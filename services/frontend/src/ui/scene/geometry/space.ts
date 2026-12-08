export type Point = readonly [number, number, number];

export type Frame = {
  rows: number[][];
  normals: number[][];
  offset: Point;
};

export function frame(at: Point, turn: Point, size: Point): Frame {
  const [cx, cy, cz] = turn.map(Math.cos);
  const [sx, sy, sz] = turn.map(Math.sin);
  const rotation = [
    [cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz],
    [cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz],
    [-sy, sx * cy, cx * cy],
  ];

  return {
    rows: rotation.map((row) => row.map((value, axis) => value * size[axis])),
    normals: rotation.map((row) => row.map((value, axis) => value / size[axis])),
    offset: at,
  };
}

export function apply({ rows, offset }: Frame, point: Point): Point {
  const [x, y, z] = rows.map(
    (row, index) =>
      row[0] * point[0] + row[1] * point[1] + row[2] * point[2] + offset[index],
  );

  return [x, y, z];
}

export function orient({ normals }: Frame, normal: Point): Point {
  const turned = normals.map(
    (row) => row[0] * normal[0] + row[1] * normal[1] + row[2] * normal[2],
  );

  return unit(turned);
}

export function facing(a: Point, b: Point, c: Point) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const normal = [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];

  return Math.hypot(...normal) > 1e-12 ? unit(normal) : undefined;
}

export function angle(at: Point, next: Point, last: Point) {
  const a = next.map((value, axis) => value - at[axis]);
  const b = last.map((value, axis) => value - at[axis]);
  const cos =
    (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b));

  return Math.acos(Math.max(-1, Math.min(1, cos)));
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

function unit(vector: number[]): Point {
  const length = Math.hypot(...vector) || 1;

  return [vector[0] / length, vector[1] / length, vector[2] / length];
}
