import type { Box, Line, Page } from "../../model";
import { type Bitmap, clearRules } from "./bitmap";
import { cells } from "./cells";
import { recognizeCells } from "./recognition";

export async function tableLines(
  page: Page,
  rgb: Bitmap,
  lang: string,
  binary: string,
): Promise<Line[]> {
  const image = clearRules(rgb);
  const boxes = cells(image).flat();

  if (!boxes.length || boxes.length > 2000) {
    return page.lines;
  }

  const numbers = boxes.filter((_, i) => i % 2 === 0);
  const letters = boxes.filter((_, i) => i % 2 === 1);
  const ids = await recognizeCells(binary, lang, image, numbers, true);
  const marks = await recognizeCells(binary, lang, image, letters, false);
  const confirmed = ids.filter((id, i) => id && marks[i]).length;

  if (confirmed < 2 || confirmed < ids.length / 2) {
    return page.lines;
  }

  const result: Line[] = [];
  const regions = boxes.map(
    ([x, y, right, bottom]): Box => [
      (x / rgb.width) * page.width,
      (y / rgb.height) * page.height,
      (right / rgb.width) * page.width,
      (bottom / rgb.height) * page.height,
    ],
  );

  for (const [i, box] of regions.entries()) {
    const pair = Math.floor(i / 2);
    const text = i % 2 ? marks[pair] || "?" : ids[pair];

    if (text && ids[pair]) {
      result.push({ page: page.number, block: i, column: 0, box, text, rich: text });
    }
  }

  return [...page.lines.filter((l) => !overlaps(l.box, regions)), ...result];
}

function overlaps(box: Box, regions: Box[]): boolean {
  return regions.some(
    ([x, y, r, b]) => box[0] < r && box[2] > x && box[1] < b && box[3] > y,
  );
}
