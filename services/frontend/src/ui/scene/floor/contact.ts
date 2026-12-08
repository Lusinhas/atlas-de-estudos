import { lowest, stride } from "~/ui/scene/geometry";

export type Contact = {
  matrix: Float32Array;
  strength: number;
};

const slice = 0.18;
const pad = 0.1;

const square = [
  [-1, -1],
  [-1, 1],
  [1, 1],
  [-1, -1],
  [1, 1],
  [1, -1],
];

export function contact(surface: Float32Array, floor: boolean, spin?: number): Contact {
  const low = lowest(surface);
  const [left, right, back, front] = spread(surface, low, spin);
  const width = (right - left) / 2 + pad;
  const depth = (front - back) / 2 + pad;
  const matrix = new Float32Array(16);

  matrix[0] = width * (spin === undefined ? 1.05 : 1.25);
  matrix[5] = 1;
  matrix[10] = depth * (spin === undefined ? 1.05 : 1.25);
  matrix[12] = (left + right) / 2 + width * 0.18;
  matrix[13] = low;
  matrix[14] = (back + front) / 2 - depth * 0.12;
  matrix[15] = 1;

  return { matrix, strength: floor ? 1 : 0 };
}

export function plane(surface: Float32Array) {
  const data = new Float32Array(surface.length + stride * square.length);

  data.set(surface);

  for (const [index, [x, z]] of square.entries()) {
    data.set([x, 0, z, 0, 1, 0, 0, 0, 1, 0], surface.length + index * stride);
  }

  return data;
}

function spread(surface: Float32Array, low: number, spin?: number) {
  const bounds = [Infinity, -Infinity, Infinity, -Infinity];
  const [cos, sin] = spin === undefined ? [1, 0] : [Math.cos(spin), Math.sin(spin)];

  for (let vertex = 0; vertex < surface.length; vertex += stride) {
    if (surface[vertex + 1] < low + slice) {
      const [x, z] = [surface[vertex], surface[vertex + 2]];
      const reach = spin === undefined ? Math.hypot(x, z) : 0;
      const across = spin === undefined ? [-reach, reach] : [cos * x + sin * z];
      const along = spin === undefined ? [-reach, reach] : [cos * z - sin * x];

      bounds[0] = Math.min(bounds[0], ...across);
      bounds[1] = Math.max(bounds[1], ...across);
      bounds[2] = Math.min(bounds[2], ...along);
      bounds[3] = Math.max(bounds[3], ...along);
    }
  }

  return bounds;
}
