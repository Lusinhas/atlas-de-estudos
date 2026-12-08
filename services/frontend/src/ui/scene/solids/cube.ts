import type { Mesh, Point } from "~/ui/scene/geometry";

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

export function leaves(mesh: Mesh, width: number, height: number, depth: number) {
  const [x, z] = [width / 2, depth / 2];

  box(mesh, width, height, depth);

  for (const share of [-0.25, 0.08, 0.3]) {
    const y = share * height;

    mesh.line([x, y, -z], [x, y, z]);
    mesh.line([-x, y, -z], [-x, y, z]);
    mesh.line([-x, y, z], [x, y, z]);
    mesh.line([-x, y, -z], [x, y, -z]);
  }
}
