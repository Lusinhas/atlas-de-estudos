import type { TTF } from "fonteditor-core";
import sharp from "sharp";
import { boundary } from "./boundary";
import { outline } from "./outline";

export async function rasterize(glyph: TTF.Glyph, step: number) {
  if (!glyph.contours?.length) {
    return;
  }

  const points = glyph.contours.flat();
  const x = Math.floor(Math.min(...points.map((point) => point.x)) / step);
  const top = Math.ceil(Math.max(...points.map((point) => point.y)) / step);
  const width = Math.ceil(Math.max(...points.map((point) => point.x)) / step) - x;
  const height = top - Math.floor(Math.min(...points.map((point) => point.y)) / step);
  if (!width || !height) {
    return;
  }

  const path = glyph.contours.map(outline).join(" ");
  const view = [x * step, -top * step, width * step, height * step].join(" ");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"` +
    ` viewBox="${view}"><path d="${path}" transform="scale(1 -1)"/></svg>`;
  const { data, info } = await sharp(Buffer.from(svg))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const filled = Uint8Array.from({ length: width * height }, (_, index) =>
    Number(data[index * info.channels + 3] >= 128),
  );
  const contours = boundary(width, height, filled).map((loop) =>
    loop.map(([column, row]) => ({
      x: (x + column) * step,
      y: (top - row) * step,
      onCurve: true,
    })),
  );

  if (contours.length) {
    glyph.contours = contours;
    glyph.leftSideBearing = Math.min(...contours.flat().map((point) => point.x));
  }
}
