import { RegionError } from "~/appearance/capture/dom";
import type { Region } from "./region";

export async function aligned<T>(shot: Region, paint: () => Promise<T>) {
  const { dom, region } = shot;
  const x = -dom.fractionX;
  const y = -dom.fractionY;

  if (!x && !y) {
    return paint();
  }

  const sheet = await region.page().evaluateHandle(
    ({ x, y }) => {
      const root = getComputedStyle(document.documentElement);
      const position = root.position === "static" ? "relative" : root.position;
      const shift = (start: string, delta: number) =>
        (root.position === "static" ? 0 : Number.parseFloat(start) || 0) + delta;
      const left = shift(root.left, x);
      const top = shift(root.top, y);
      const style = new CSSStyleSheet();
      style.replaceSync(`:root {
        position: ${position} !important;
        left: ${left}px !important;
        top: ${top}px !important;
      }`);
      document.adoptedStyleSheets.push(style);

      return style;
    },
    { x, y },
  );

  try {
    await geometry(shot, x, y);
    return await paint();
  } finally {
    await sheet
      .evaluate((style) => {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
          (current) => current !== style,
        );
      })
      .finally(() => sheet.dispose());
    await geometry(shot, 0, 0);
  }
}

async function geometry(shot: Region, x: number, y: number) {
  const { dom, region } = shot;
  const expected = [
    dom.x + dom.fractionX + x,
    dom.y + dom.fractionY + y,
    dom.width,
    dom.height,
  ];
  const matches = await region.evaluate((node, expected) => {
    const box = node.getBoundingClientRect();
    const actual = [box.left + scrollX, box.top + scrollY, box.width, box.height];

    return actual.every((value, i) => Math.abs(value - expected[i]) < 0.001);
  }, expected);

  if (!matches) {
    throw new RegionError("a geometria da região mudou ao alinhar a captura");
  }
}
