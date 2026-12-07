import type { Mesh, Point } from "./mesh";

export type Profile = readonly (readonly [number, number, number?])[];

export const turn = Math.PI * 2;
export const quarter = Math.PI / 2;

const sides = [
  [1, 3, 7, 5],
  [0, 4, 6, 2],
  [2, 6, 7, 3],
  [0, 1, 5, 4],
  [4, 5, 7, 6],
  [0, 2, 3, 1],
];

export function box(mesh: Mesh, width: number, height: number, depth: number) {
  const corner = (index: number): Point => [
    index & 1 ? width / 2 : -width / 2,
    index & 2 ? height / 2 : -height / 2,
    index & 4 ? depth / 2 : -depth / 2,
  ];

  for (const [a, b, c, d] of sides) {
    mesh.quad(corner(a), corner(b), corner(c), corner(d));
  }
}

export function lathe(
  mesh: Mesh,
  profile: Profile,
  steps: number,
  arc = turn,
  start = 0,
) {
  const point = (index: number, step: number): Point => {
    const [radius, depth] = profile[index];
    const angle = start + (arc * step) / steps;

    return [radius * Math.cos(angle), radius * Math.sin(angle), depth];
  };

  for (let index = 1; index < profile.length; index++) {
    const tone = profile[index][2];

    if (tone !== undefined) {
      mesh.paint(tone);
    }

    for (let step = 0; step < steps; step++) {
      const a = point(index - 1, step);
      const b = point(index - 1, step + 1);
      const c = point(index, step + 1);
      const d = point(index, step);

      mesh.quad(a, b, c, d);
    }
  }
}

export function ring(
  mesh: Mesh,
  [inner, outer]: readonly [number, number],
  depth: number,
  steps: number,
  start = Math.PI / steps,
) {
  const half = depth / 2;
  const profile: Profile = [
    [inner, -half],
    [outer, -half],
    [outer, half],
    [inner, half],
    [inner, -half],
  ];

  lathe(mesh, profile, steps, turn, start);
}

export function tube(
  mesh: Mesh,
  radius: number,
  width: number,
  steps: number,
  arc = turn,
  start = 0,
) {
  const profile: Profile = Array.from({ length: 7 }, (_, index) => {
    const angle = Math.PI + (index * turn) / 6;

    return [radius + width * Math.cos(angle), width * Math.sin(angle)];
  });

  lathe(mesh, profile, steps, arc, start);
}
