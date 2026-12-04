import type { Box } from "../../model";
import type { Bitmap } from "./bitmap";

export function sheet(image: Bitmap, boxes: Box[], columns: number) {
  const cellWidth = Math.max(...boxes.map(([x, , right]) => right - x)) + 15;
  const cellHeight = Math.max(...boxes.map(([, y, , bottom]) => bottom - y)) * 2;
  const width = columns * cellWidth + 32;
  const height = Math.ceil(boxes.length / columns) * cellHeight + 32;

  if (width * height > 12_000_000) {
    return;
  }

  const data = Buffer.alloc(width * height, 255);
  const positions = boxes.map(([x, y, right, bottom], i): Box => {
    const left = 16 + (i % columns) * cellWidth;
    const top = 16 + Math.floor(i / columns) * cellHeight;

    for (let j = y; j < bottom; j++) {
      const start = j * image.width;
      const source = image.data.subarray(start + x, start + right);
      data.set(source, (top + j - y) * width + left);
    }

    return [left, top, left + right - x, top + bottom - y];
  });
  const header = Buffer.from(`P5\n${width} ${height}\n255\n`);

  return { bytes: Buffer.concat([header, data]), positions, height };
}

export function characters(tsv: string, positions: Box[], height: number): string[] {
  const values = positions.map(() => "");

  for (const line of tsv.trim().split("\n")) {
    const match = /^(\S) (\d+) (\d+) (\d+) (\d+) \d+$/u.exec(line);

    if (match?.[1]) {
      const x = (Number(match[2]) + Number(match[4])) / 2;
      const y = height - (Number(match[3]) + Number(match[5])) / 2;
      const i = positions.findIndex(
        ([l, t, r, b]) => l <= x && x < r && t <= y && y < b,
      );

      if (i !== -1) {
        values[i] += match[1];
      }
    }
  }

  return values;
}
