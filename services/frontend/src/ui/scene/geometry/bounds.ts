export const stride = 10;

export const span = 7;

export type Model = { surface: Float32Array; lines: Float32Array };

export function fit(surface: Float32Array, lines: Float32Array): Model {
  const points = [
    ...corners(surface, stride, 0),
    ...corners(lines, span, 0),
    ...corners(lines, span, 3),
  ];
  const center = middle(points);
  const radius = Math.max(
    ...points.map((point) => Math.hypot(...point.map((v, a) => v - center[a]))),
  );

  const place = (data: Float32Array, start: number) => {
    for (let axis = 0; axis < 3; axis++) {
      data[start + axis] = (data[start + axis] - center[axis]) / radius;
    }
  };

  for (let vertex = 0; vertex < surface.length; vertex += stride) {
    place(surface, vertex);
  }

  for (let segment = 0; segment < lines.length; segment += span) {
    place(lines, segment);
    place(lines, segment + 3);
  }

  return { surface, lines };
}

export function lowest(data: Float32Array) {
  let low = Number.POSITIVE_INFINITY;

  for (let vertex = 1; vertex < data.length; vertex += stride) {
    low = Math.min(low, data[vertex]);
  }

  return low;
}

function corners(data: Float32Array, size: number, start: number) {
  const list: number[][] = [];

  for (let index = start; index < data.length; index += size) {
    list.push([data[index], data[index + 1], data[index + 2]]);
  }

  return list;
}

function middle(points: number[][]) {
  return [0, 1, 2].map((axis) => {
    const values = points.map((point) => point[axis]);

    return (Math.min(...values) + Math.max(...values)) / 2;
  });
}
