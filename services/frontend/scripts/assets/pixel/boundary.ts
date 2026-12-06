export function boundary(width: number, height: number, filled: Uint8Array) {
  const stride = width + 1;
  const edges = new Map<number, number[]>();
  const add = (from: number, to: number) => {
    const adjacent = edges.get(from);
    if (adjacent) {
      adjacent.push(to);
    } else {
      edges.set(from, [to]);
    }
  };

  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const cell = row * width + column;
      if (!filled[cell]) {
        continue;
      }

      const corner = row * stride + column;

      if (!filled[cell - width]) {
        add(corner, corner + 1);
      }

      if (column + 1 === width || !filled[cell + 1]) {
        add(corner + 1, corner + stride + 1);
      }

      if (!filled[cell + width]) {
        add(corner + stride + 1, corner + stride);
      }

      if (column === 0 || !filled[cell - 1]) {
        add(corner + stride, corner);
      }
    }
  }

  const contours: [number, number][][] = [];
  while (edges.size) {
    const start = edges.keys().next().value as number;
    const loop = trace(edges, start);
    contours.push(loop.map((point) => [point % stride, Math.floor(point / stride)]));
  }

  return contours;
}

function trace(edges: Map<number, number[]>, start: number) {
  const contour = [start];
  let current = start;
  let direction = 0;

  do {
    const adjacent = edges.get(current);
    const next = adjacent?.pop();
    if (next === undefined) {
      throw new Error("O contorno pixelado precisa formar um circuito.");
    }

    if (!adjacent?.length) {
      edges.delete(current);
    }

    if (direction && next - current !== direction) {
      contour.push(current);
    }

    direction = next - current;
    current = next;
  } while (current !== start);

  return contour;
}
