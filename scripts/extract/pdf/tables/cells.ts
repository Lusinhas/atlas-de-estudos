import type { Box } from "../../model";
import type { Bitmap } from "./bitmap";

type Span = [number, number];

export function cells(image: Bitmap): Box[][] {
  const { data, width, height } = image;
  const rows = new Uint32Array(height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[y * width + x] === 0) {
        rows[y] = (rows[y] ?? 0) + 1;
      }
    }
  }

  const bands = runs(rows, 4, 3);
  const candidates = bands.map((band) => boxes(image, band)).filter((r) => r.length);

  return candidates.filter((row) =>
    candidates.some((other) => other !== row && aligned(row, other)),
  );
}

function boxes({ data, width }: Bitmap, [top, bottom]: Span): Box[] {
  const size = bottom - top;

  if (size < 8) {
    return [];
  }

  const cols = new Uint16Array(width);

  for (let y = top; y < bottom; y++) {
    for (let x = 0; x < width; x++) {
      if (data[y * width + x] === 0) {
        cols[x] = (cols[x] ?? 0) + 1;
      }
    }
  }

  const words = runs(cols, 1, Math.floor(size * 0.65)).filter(([a, b]) => b - a > 2);

  if (
    words.length < 2 ||
    words.length % 2 ||
    words.some(([a, b]) => b - a > size * 3)
  ) {
    return [];
  }

  return words.map(([left, right]) => [left, top, right, bottom]);
}

function aligned(a: Box[], b: Box[]): boolean {
  return (
    a.length === b.length &&
    a.every(([x, y, right, bottom], i) => {
      const other = b[i];

      return other && Math.abs(x + right - other[0] - other[2]) < bottom - y;
    })
  );
}

function runs(counts: Uint16Array | Uint32Array, minimum: number, gap: number): Span[] {
  const spans: Span[] = [];
  let span: Span | undefined;

  for (const [i, n] of counts.entries()) {
    if (n <= minimum) {
      continue;
    }

    if (!span || i - span[1] > gap) {
      span = [i, i + 1];
      spans.push(span);
    } else {
      span[1] = i + 1;
    }
  }

  return spans;
}
