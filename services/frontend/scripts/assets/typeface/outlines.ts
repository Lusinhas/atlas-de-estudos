import type { TTF } from "fonteditor-core";

const cuts: Record<string, [number, number, number][]> = {
  A: [
    [8, 0, -20],
    [9, 0, -20],
    [10, 0, 54],
    [11, 0, 54],
  ],
  E: [
    [7, -30, 0],
    [11, -35, 0],
    [15, -30, 0],
  ],
  F: [
    [7, -35, 0],
    [11, -30, 0],
  ],
  L: [[7, -30, 0]],
  T: [
    [4, 25, 0],
    [7, -25, 0],
  ],
  t: [
    [15, -34, 0],
    [23, -14, 0],
  ],
};

export function cutLetters(glyphs: TTF.Glyph[]) {
  for (const [name, edits] of Object.entries(cuts)) {
    const glyph = glyphs.find((entry) => entry.name === name);

    if (!glyph) {
      throw new Error(`A matriz não contém a letra ${name}.`);
    }

    const points = glyph.contours.flat();

    for (const [index, dx, dy] of edits) {
      points[index].x += dx;
      points[index].y += dy;
    }
  }
}
