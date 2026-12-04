import type { Box, Line } from "../model";
import type { Region } from "../pdf";

interface Positioned<T extends Region> {
  entry: T;
  column: number;
}

export function ordered<T extends Region>(images: T[], lines: Line[]): Positioned<T>[] {
  const positions = images.map((entry) => ({
    entry,
    column: closestColumn(entry, lines),
  }));

  return positions.sort(
    (a, b) =>
      a.entry.page - b.entry.page ||
      a.column - b.column ||
      a.entry.box[1] - b.entry.box[1] ||
      a.entry.box[0] - b.entry.box[0],
  );
}

export function precedes({ entry, column }: Positioned<Region>, line: Line) {
  if (entry.page !== line.page) {
    return entry.page < line.page;
  }

  return column === line.column ? entry.box[1] < line.box[1] : column < line.column;
}

function closestColumn(entry: Region, lines: Line[]) {
  let minimum = Infinity;
  let column = 0;

  for (const line of lines) {
    if (line.page !== entry.page) {
      continue;
    }

    const distance = separation(entry.box, line.box);

    if (distance < minimum) {
      minimum = distance;
      column = line.column;
    }
  }

  return column;
}

function separation(a: Box, b: Box) {
  const horizontal = Math.max(b[0] - a[2], a[0] - b[2], 0);

  return 3 * horizontal + Math.abs(a[1] - b[1]);
}
