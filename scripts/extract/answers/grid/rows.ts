import type { Line } from "../../model";

export function levels(lines: Line[]): Line[][] {
  const result: Line[][] = [];
  let row: Line[] = [];
  let center = 0;
  let tolerance = 0;

  for (const line of [...lines].sort((a, b) => middle(a) - middle(b))) {
    const y = middle(line);
    const height = Math.max(1, line.box[3] - line.box[1]);

    if (!row.length || y - center > Math.min(tolerance, height * 0.48)) {
      row = [];
      result.push(row);
      center = y;
      tolerance = height * 0.48;
    }

    row.push(line);
  }

  return result.map((r) => r.sort((a, b) => a.box[0] - b.box[0]));
}

function middle(line: Line): number {
  return (line.box[1] + line.box[3]) / 2;
}
