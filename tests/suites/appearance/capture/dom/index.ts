import type { Locator } from "@playwright/test";

export { visibleText } from "./text";

export class RegionError extends Error {}

export function inspect(region: Locator) {
  return region.evaluate(
    async (root) => {
      let timer: number | undefined;
      const timeout = new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error("assets")), 10_000);
      });
      const ready = async () => {
        await document.fonts.ready;
        const images = [
          ...(root instanceof HTMLImageElement ? [root] : []),
          ...root.querySelectorAll("img"),
        ].filter((image) => image.checkVisibility({ visibilityProperty: true }));

        for (const image of images) {
          if (!image.complete && image.loading === "lazy") {
            image.scrollIntoView({ block: "center", behavior: "instant" });
          }

          await image.decode();
        }

        root.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: "instant",
        });
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        });
      };
      await Promise.race([ready(), timeout]).finally(() => window.clearTimeout(timer));

      const box = root.getBoundingClientRect();
      const style = getComputedStyle(root);
      const graphic = "img,svg,canvas,video,input,select,textarea";
      const visible = root.checkVisibility({
        opacityProperty: true,
        visibilityProperty: true,
      });

      return {
        width: box.width,
        height: box.height,
        x: Math.round(box.left + scrollX),
        y: Math.round(box.top + scrollY),
        fractionX: box.left + scrollX - Math.round(box.left + scrollX),
        fractionY: box.top + scrollY - Math.round(box.top + scrollY),
        viewport: [innerWidth, innerHeight, devicePixelRatio],
        drawing:
          root.matches(graphic) ||
          Boolean(root.querySelector(graphic)) ||
          style.backgroundImage !== "none",
        visible,
        style: {
          color: style.color,
          background: style.backgroundColor,
          size: style.fontSize,
          weight: style.fontWeight,
          spacing: style.letterSpacing,
          alignment: style.textAlign,
          border: style.border,
          radius: style.borderRadius,
          shadow: style.boxShadow,
        },
      };
    },
    undefined,
    { timeout: 12_000 },
  );
}

export async function verifyAlignedGeometry(
  dom: Awaited<ReturnType<typeof inspect>>,
  region: Locator,
  x: number,
  y: number,
) {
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
