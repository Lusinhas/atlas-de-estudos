import type { Line, Page } from "../../model";
import { dividers } from "./spans";

export function bands(page: Page, lines: Line[], split: number | null): Line[][] {
  const spans = split === null ? [] : dividers(page, lines, split);
  const groups: Line[][] = Array.from({ length: spans.length * 2 + 1 }, () => []);

  for (const line of lines) {
    const middle = (line.box[1] + line.box[3]) / 2;
    const band = spans.findIndex(([, end]) => middle <= end);
    const span = spans[band];
    const index = span ? 2 * band + Number(middle >= span[0]) : groups.length - 1;
    const column =
      split !== null && !(index % 2) && line.box[0] >= split - page.width * 0.008
        ? 1
        : 0;

    groups[index]?.push({ ...line, column });
  }

  return groups.flatMap((group) => {
    const first = group.filter((l) => l.column === 0).sort(vertical);
    const second = group.filter((l) => l.column === 1).sort(vertical);

    return [first, second].filter((part) => part.length);
  });
}

function vertical(a: Line, b: Line) {
  const ay = Math.round((a.box[1] + a.box[3]) / 2);
  const by = Math.round((b.box[1] + b.box[3]) / 2);

  return ay - by || a.box[0] - b.box[0];
}
