import { choiceMark, type Line } from "../../model";

const question = /^(?:quest[ãa]o\s*\d+(?:\s*\/\s*\d+)?[\s\p{Pd}._]*|\{\d+\})$/iu;

export function gutter(lines: Line[], width: number, mode: "auto" | "one" | "two") {
  if (mode === "one") {
    return null;
  }

  const prose = lines.filter(
    ({ box, text }) =>
      (box[2] - box[0] > width * 0.1 && text.length > 8) ||
      question.test(text) ||
      Boolean(choiceMark(text)),
  );
  let best = width / 2;
  let score = -Infinity;

  for (let step = -8; step <= 8; step++) {
    const x = width * (0.5 + step * 0.008);
    const rated = evidence(prose, x, width) - Math.abs(step) * 0.15;

    if (rated > score) {
      best = x;
      score = rated;
    }
  }

  return mode === "two" || score >= 2 ? best : null;
}

function evidence(lines: Line[], x: number, width: number) {
  const slack = width * 0.008;
  const left = lines.filter(({ box }) => box[2] <= x + slack);
  const right = lines.filter(({ box }) => box[0] >= x - slack);
  const overlapping = overlap(left, right);
  const aligned = right.filter(({ box }) => box[0] <= x + width * 0.1);
  const clipped = lines.filter(
    ({ box }) =>
      box[0] < x - slack && box[2] > x + slack && box[2] - box[0] < width * 0.5,
  );

  const labels = aligned.map(choiceNumber).filter((index) => index >= 0);
  const markers =
    left.some((line) => question.test(line.text)) &&
    aligned.some((line) => question.test(line.text));
  const structured = Math.min(left.length, new Set(labels).size);

  return Math.max(
    markers ? 4 : 0,
    structured,
    Math.min(overlapping, right.length, aligned.length) - clipped.length * 0.4,
  );
}

export function choiceNumber(line: Line) {
  const mark = choiceMark(line.text.trim());

  return mark ? mark.letter.charCodeAt(0) - 65 : -1;
}

function overlap(left: Line[], right: Line[]) {
  const ordered = right.toSorted((a, b) => a.box[1] - b.box[1]);
  let next = 0;
  let bottom = -Infinity;
  let total = 0;

  for (const line of left.toSorted((a, b) => a.box[3] - b.box[3])) {
    let entry = ordered[next];

    while (entry && entry.box[1] <= line.box[3]) {
      bottom = Math.max(bottom, entry.box[3]);
      next++;
      entry = ordered[next];
    }

    total += Number(bottom >= line.box[1]);
  }

  return total;
}
