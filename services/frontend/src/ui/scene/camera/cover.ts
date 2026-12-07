import type { Aim, Bounds, Framer } from "./fit";

type Spot = [number, number];

const cells = 24;
const presence = 0.6;

export function balance(framer: Framer, target: Aim, triangles: number): Aim {
  const bounds = framer.project(target);
  const area = ((bounds.right - bounds.left) * (bounds.high - bounds.low)) / 4;
  const filled = area * coverage(framer, target, bounds, triangles);
  const scale = Math.min(1, presence / Math.sqrt(Math.max(filled, 1e-6)));
  const middle = framer.depth(target);

  return { ...target, distance: target.distance - middle + middle / scale };
}

function coverage(framer: Framer, target: Aim, bounds: Bounds, triangles: number) {
  const grid = new Uint8Array(cells * cells);
  const width = bounds.right - bounds.left || 1;
  const height = bounds.high - bounds.low || 1;
  const cell = (point: number): Spot => {
    const [x, y] = framer.point(point * 3, target);

    return [((x - bounds.left) / width) * cells, ((y - bounds.low) / height) * cells];
  };

  for (let triangle = 0; triangle < triangles; triangle++) {
    const first = triangle * 3;

    fill(grid, cell(first), cell(first + 1), cell(first + 2));
  }

  return grid.reduce((sum, value) => sum + value, 0) / grid.length;
}

function fill(grid: Uint8Array, a: Spot, b: Spot, c: Spot) {
  const area = edge(a, b, c);
  const [left, right] = range(a[0], b[0], c[0]);
  const [low, high] = range(a[1], b[1], c[1]);

  if (Math.abs(area) < 1e-9) {
    return;
  }

  for (let row = low; row <= high; row++) {
    for (let column = left; column <= right; column++) {
      const point: Spot = [column + 0.5, row + 0.5];
      const sides = [edge(a, b, point), edge(b, c, point), edge(c, a, point)];

      grid[row * cells + column] |= +sides.every((value) => value * area >= 0);
    }
  }
}

function range(...values: number[]) {
  const low = Math.max(0, Math.floor(Math.min(...values)));

  return [low, Math.min(cells - 1, Math.floor(Math.max(...values)))];
}

function edge(a: Spot, b: Spot, point: Spot) {
  return (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]);
}
