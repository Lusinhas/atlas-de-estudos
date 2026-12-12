import type { Mesh, Point } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { lathe, type Profile, peaks, quarter, ring, sphere } from "~/ui/scene/solids";

const ink = tone.ink | finish.flat;

const pot: Profile = [
  [0, -0.9],
  [0.4, -0.9],
  [0.52, -0.22],
  [0.6, -0.2],
  [0.6, -0.05],
  [0.52, -0.05],
  [0.52, -0.1],
  [0, -0.1],
];

const board: Profile = [
  [0, -0.05],
  [0.9, -0.05],
  [1, 0],
  [0.9, 0.05],
  [0, 0.05],
];

const leaves = [
  [-0.32, 0.3, -0.45, 0.38],
  [0.32, 0.5, 0.45, 0.36],
  [-0.06, 0.8, 1.2, 0.3],
];

const dabs = [
  [-0.42, 0.32, tone.wash],
  [-0.05, 0.48, tone.accent],
  [0.36, 0.38, ink],
  [0.58, 0.02, tone.wash],
  [0.34, -0.36, tone.paper],
];

export function plant(mesh: Mesh) {
  lathe(mesh.place(tone.wash, [0, 0, 0], [-quarter, 0, 0]), pot, 40);
  ring(mesh.place(tone.wash, [0, 0.3, 0], [-quarter, 0, 0]), [0, 0.04], 0.8, 12, 0);

  for (const [x, y, angle, size] of leaves) {
    const shape: Point = [size, size * 0.45, 0.07];

    sphere(mesh.place(tone.tint, [x, y, 0], [0, 0, angle], shape), 2, () => tone.tint);
    rib(mesh);
  }
}

function rib(mesh: Mesh) {
  const point = (x: number): Point => [x, 0, Math.sqrt(1 - x * x) * 1.04];

  for (let step = 0; step < 6; step++) {
    mesh.line(point(-0.75 + step * 0.25), point(-0.5 + step * 0.25));
  }
}

export function ball(mesh: Mesh) {
  sphere(mesh.place(tone.paper), 3, patch);
}

export function palette(mesh: Mesh) {
  lathe(mesh.place(tone.paper, [0, 0, 0], [0, 0, 0], [1, 0.74, 1]), board, 48);
  ring(mesh.place(ink, [-0.52, -0.22, 0.04]), [0, 0.13], 0.04, 20);

  for (const [x, y, color] of dabs) {
    const dab = mesh.place(color, [x, y, 0.05], [0, 0, 0], [0.15, 0.13, 0.07]);

    sphere(dab, 2, () => color);
  }
}

function patch(center: Point) {
  const near = peaks.some(
    (peak) => peak[0] * center[0] + peak[1] * center[1] + peak[2] * center[2] > 0.93,
  );

  return near ? ink : tone.paper;
}
