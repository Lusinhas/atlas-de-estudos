import type { Mesh, Point } from "~/ui/scene/geometry";

type Face = readonly [Point, Point, Point];

const golden = (1 + Math.sqrt(5)) / 2;
const corners: Point[] = [
  [-1, golden, 0],
  [1, golden, 0],
  [-1, -golden, 0],
  [1, -golden, 0],
  [0, -1, golden],
  [0, 1, golden],
  [0, -1, -golden],
  [0, 1, -golden],
  [golden, 0, -1],
  [golden, 0, 1],
  [-golden, 0, -1],
  [-golden, 0, 1],
];
const faces =
  "0b5 051 017 07a 0ab 159 5b4 ba2 a76 718 394 342 326 368 389 495 24b 62a 867 981";

export const peaks = corners.map((corner) => unit(corner));

export function sphere(mesh: Mesh, detail: number, tone: (center: Point) => number) {
  for (const face of divide(seeds(), detail)) {
    mesh.paint(tone(unit(face[0], face[1], face[2])));
    mesh.smooth(face, face);
  }
}

function seeds() {
  return faces.split(" ").map((code): Face => {
    const [a, b, c] = [...code].map((digit) => corners[Number.parseInt(digit, 16)]);

    return [unit(a), unit(b), unit(c)];
  });
}

function divide(faces: Face[], detail: number): Face[] {
  if (detail === 0) {
    return faces;
  }

  const split = faces.flatMap(([a, b, c]): Face[] => {
    const [ab, bc, ca] = [unit(a, b), unit(b, c), unit(c, a)];

    return [
      [a, ab, ca],
      [b, bc, ab],
      [c, ca, bc],
      [ab, bc, ca],
    ];
  });

  return divide(split, detail - 1);
}

function unit(...points: Point[]): Point {
  const sum = [0, 1, 2].map((axis) =>
    points.reduce((total, point) => total + point[axis], 0),
  );
  const length = Math.hypot(...sum);

  return [sum[0] / length, sum[1] / length, sum[2] / length];
}
