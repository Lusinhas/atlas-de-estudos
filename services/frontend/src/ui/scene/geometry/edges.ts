import { stride } from "./bounds";
import { facing, type Point } from "./space";

type Edge = { from: Point; to: Point; faces: Point[]; materials: number[] };

const crease = Math.cos((32 * Math.PI) / 180);

export function features(values: number[], start: number, strokes: number[]) {
  const edges = new Map<string, Edge>();
  const corners = new Map<string, number[]>();

  for (let index = start; index < values.length; index += stride * 3) {
    const points = [0, 1, 2].map((corner) => read(values, index + corner * stride));
    const face = facing(points[0], points[1], points[2]);
    const material = values[index + 6];

    for (let corner = 0; corner < 3 && face; corner++) {
      const [next, last] = [points[(corner + 1) % 3], points[(corner + 2) % 3]];

      gather(corners, points[corner], face, angle(points[corner], next, last));
      join(edges, points[corner], next, face, material);
    }
  }

  outline(values, start, corners);

  for (const edge of edges.values()) {
    if (sharp(edge)) {
      strokes.push(...edge.from, ...edge.to, 1);
    }
  }
}

function sharp({ faces, materials }: Edge) {
  if (faces.length !== 2) {
    return true;
  }

  const [a, b] = faces;

  return (
    materials[0] !== materials[1] || a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < crease
  );
}

function join(
  edges: Map<string, Edge>,
  a: Point,
  b: Point,
  face: Point,
  material: number,
) {
  const [first, second] = [key(a), key(b)].sort();
  const name = `${first}|${second}`;
  const edge = edges.get(name) ?? { from: a, to: b, faces: [], materials: [] };

  edge.faces.push(face);
  edge.materials.push(material);
  edges.set(name, edge);
}

function gather(
  corners: Map<string, number[]>,
  point: Point,
  face: Point,
  weight: number,
) {
  const name = key(point);
  const sum = corners.get(name) ?? [0, 0, 0];

  corners.set(
    name,
    sum.map((value, axis) => value + face[axis] * weight),
  );
}

function angle(at: Point, next: Point, last: Point) {
  const a = next.map((value, axis) => value - at[axis]);
  const b = last.map((value, axis) => value - at[axis]);
  const cos =
    (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b));

  return Math.acos(Math.max(-1, Math.min(1, cos)));
}

function outline(values: number[], start: number, corners: Map<string, number[]>) {
  for (let index = start; index < values.length; index += stride) {
    const sum = corners.get(key(read(values, index))) ?? [0, 1, 0];
    const length = Math.hypot(...sum) || 1;

    for (let axis = 0; axis < 3; axis++) {
      values[index + 7 + axis] = sum[axis] / length;
    }
  }
}

function read(values: number[], index: number): Point {
  return [values[index], values[index + 1], values[index + 2]];
}

function key(point: Point) {
  return point.map((value) => Math.round(value * 1e4)).join(",");
}
