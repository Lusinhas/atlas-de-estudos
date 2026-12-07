import { fit } from "./bounds";

export type Point = readonly [number, number, number];

type Affine = readonly (readonly number[])[];

const origin: Point = [0, 0, 0];
const unit: Point = [1, 1, 1];

export class Mesh {
  private readonly values: number[] = [];
  private matrix = affine(origin, origin, unit);
  private tone = 0;

  place(tone: number, at = origin, turn = origin, size = unit) {
    this.tone = tone;
    this.matrix = affine(at, turn, size);

    return this;
  }

  paint(tone: number) {
    this.tone = tone;
  }

  triangle(a: Point, b: Point, c: Point) {
    const corners = [a, b, c].map((point) => apply(this.matrix, point));
    const normal = facing(corners[0], corners[1], corners[2]);

    if (!normal) {
      return;
    }

    for (const corner of corners) {
      this.values.push(...corner, ...normal, this.tone);
    }
  }

  quad(a: Point, b: Point, c: Point, d: Point) {
    this.triangle(a, b, c);
    this.triangle(a, c, d);
  }

  build() {
    return fit(Float32Array.from(this.values));
  }
}

export function spot(
  origin: Point,
  yaw: number,
  lean: number,
  [x, y, z]: Point,
): Point {
  const lifted = Math.cos(lean) * y - Math.sin(lean) * z;
  const deep = Math.sin(lean) * y + Math.cos(lean) * z;

  return [
    origin[0] + Math.cos(yaw) * x + Math.sin(yaw) * deep,
    origin[1] + lifted,
    origin[2] - Math.sin(yaw) * x + Math.cos(yaw) * deep,
  ];
}

function affine(at: Point, turn: Point, size: Point): Affine {
  const [cx, cy, cz] = turn.map(Math.cos);
  const [sx, sy, sz] = turn.map(Math.sin);
  const rows = [
    [cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz],
    [cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz],
    [-sy, sx * cy, cx * cy],
  ];

  return rows.map((row, index) => [
    ...row.map((value, axis) => value * size[axis]),
    at[index],
  ]);
}

function apply(matrix: Affine, [x, y, z]: Point): Point {
  const [a, b, c] = matrix.map((row) => row[0] * x + row[1] * y + row[2] * z + row[3]);

  return [a, b, c];
}

function facing(a: Point, b: Point, c: Point) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const normal = [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
  const length = Math.hypot(...normal);

  return length > 1e-9 ? normal.map((value) => value / length) : undefined;
}
