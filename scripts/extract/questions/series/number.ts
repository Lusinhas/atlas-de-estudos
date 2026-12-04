import type { Line } from "../../model";

const bold = /^\[b\]\s*(\d{1,3})\s*\[\/b\]/u;
const digits = /^(\d{1,3})(?:\s+|$)/u;

export function prefix(line: Line) {
  const label = bold.exec(line.rich)?.[1];
  const start = label ? digits.exec(line.text) : null;

  return start && start[1] === label ? start : null;
}

export function withinRow(lines: Line[], index: number, line: Line) {
  const height = line.box[3] - line.box[1];

  return lines
    .slice(Math.max(0, index - 5), index)
    .some(
      (other) =>
        other.page === line.page &&
        other.column === line.column &&
        other.box[2] <= line.box[0] &&
        Math.abs(other.box[3] - line.box[3]) < height / 3,
    );
}
