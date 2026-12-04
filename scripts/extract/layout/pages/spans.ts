import type { Box, Line, Page } from "../../model";
import { choiceNumber } from "./columns";

type Span = [number, number];

export function dividers(page: Page, lines: Line[], x: number) {
  const wide = (box: Box) =>
    box[0] < x - page.width * 0.12 &&
    box[2] > x + page.width * 0.1 &&
    box[2] - box[0] > page.width * 0.52;
  const broad = lines.filter((line) => wide(line.box));
  const paragraphs = new Set(broad.map((line) => line.block));
  const bars = lines.filter((line) => {
    if (paragraphs.has(line.block) && line.box[0] < x - page.width * 0.1) {
      return true;
    }

    if (!/^(?:quest[ãa]o\s*\d+|\{\d+\})$/iu.test(line.text.trim())) {
      return false;
    }

    return broad.some(
      (next) =>
        next.box[1] >= line.box[1] &&
        next.box[1] - line.box[3] < 18 &&
        Math.abs(next.box[0] - line.box[0]) < 15,
    );
  });
  const boxes = page.graphics.filter(
    (box) =>
      wide(box) && box[3] - box[1] < page.height * 0.78 && !dividedText(lines, box, x),
  );
  const spans = [...boxes, ...bars.map((l) => l.box), ...broad.map((l) => l.box)].map(
    (box): Span => [box[1] - 0.8, box[3] + 0.8],
  );

  return combine(spans);
}

function dividedText(lines: Line[], box: Box, split: number) {
  return lines.some((line) => {
    const [left, top, right, end] = line.box;
    const y = (top + end) / 2;

    if (y < box[1] || y > box[3] || right < box[0] || left > box[2]) {
      return false;
    }

    const local = right < split + 4 || left > split - 4;

    return (
      local &&
      (line.text.length > 28 ||
        /^quest[ãa]o\s*\d+/iu.test(line.text) ||
        choiceNumber(line) >= 0)
    );
  });
}

function combine(spans: Span[]) {
  const merged: Span[] = [];

  for (const span of spans.sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1);

    if (last && span[0] <= last[1]) {
      last[1] = Math.max(last[1], span[1]);
    } else {
      merged.push(span);
    }
  }

  return merged;
}
