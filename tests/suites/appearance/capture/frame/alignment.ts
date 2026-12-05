import { verifyAlignedGeometry } from "~/appearance/capture/dom";
import type { Region } from "./region";

export async function aligned<T>(shot: Region, paint: () => Promise<T>) {
  const { dom, region } = shot;
  const x = -dom.fractionX;
  const y = -dom.fractionY;

  if (!x && !y) {
    return paint();
  }

  const shift = await region.evaluateHandle(
    (node, { x, y }) => {
      const fixed = getComputedStyle(node).position === "fixed";
      const element = fixed ? (node as HTMLElement) : document.documentElement;
      const before = element.getBoundingClientRect();
      const computed = getComputedStyle(element);
      let sheet: CSSStyleSheet | undefined;
      let original: [string, string] | undefined;

      if (fixed) {
        const { style } = element;
        original = [
          style.getPropertyValue("transform"),
          style.getPropertyPriority("transform"),
        ];
        const matrix = computed.transform === "none" ? "" : ` ${computed.transform}`;
        style.setProperty(
          "transform",
          `translate(${x}px, ${y}px)${matrix}`,
          "important",
        );
      } else {
        const position =
          computed.position === "static" ? "relative" : computed.position;
        const shiftBy = (start: string, delta: number) =>
          (computed.position === "static" ? 0 : Number.parseFloat(start) || 0) + delta;
        sheet = new CSSStyleSheet();
        sheet.replaceSync(`:root {
        position: ${position} !important;
        left: ${shiftBy(computed.left, x)}px !important;
        top: ${shiftBy(computed.top, y)}px !important;
      }`);
        document.adoptedStyleSheets.push(sheet);
      }

      const after = element.getBoundingClientRect();

      return {
        original,
        sheet,
        element,
        x: after.left - before.left,
        y: after.top - before.top,
      };
    },
    { x, y },
  );

  try {
    const move = await shift.evaluate(({ x, y }) => ({ x, y }));
    await verifyAlignedGeometry(dom, region, move.x, move.y);

    return await paint();
  } finally {
    await shift
      .evaluate(({ element, original, sheet }) => {
        if (original) {
          const [value, priority] = original;
          if (value) {
            element.style.setProperty("transform", value, priority);
          } else {
            element.style.removeProperty("transform");
          }
        }

        if (sheet) {
          document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
            (current) => current !== sheet,
          );
        }
      })
      .finally(() => shift.dispose());
    await verifyAlignedGeometry(dom, region, 0, 0);
  }
}
