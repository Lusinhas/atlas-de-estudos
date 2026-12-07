import {
  lathe,
  type Mesh,
  type Point,
  type Profile,
  peaks,
  quarter,
  ring,
  sphere,
} from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

const pot: Profile = [
  [0, -0.9],
  [0.4, -0.9, tone.area],
  [0.52, -0.22],
  [0.6, -0.2, tone.deep],
  [0.6, -0.05],
  [0.52, -0.05],
  [0.52, -0.1, tone.ink],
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
  [-0.42, 0.32, tone.rose],
  [-0.05, 0.48, tone.amber],
  [0.36, 0.38, tone.leaf],
  [0.58, 0.02, tone.sky],
  [0.34, -0.36, tone.area],
];

export function plant(mesh: Mesh) {
  lathe(mesh.place(tone.area, [0, 0, 0], [-quarter, 0, 0]), pot, 12);
  ring(mesh.place(tone.leaf, [0, 0.3, 0], [-quarter, 0, 0]), [0, 0.04], 0.8, 6);

  for (const [x, y, angle, size] of leaves) {
    const shape: Point = [size, size * 0.45, 0.07];

    sphere(mesh.place(tone.leaf, [x, y, 0], [0, 0, angle], shape), 1, () => tone.leaf);
  }
}

export function ball(mesh: Mesh) {
  sphere(mesh.place(tone.paper), 2, patch);
}

export function palette(mesh: Mesh) {
  lathe(mesh.place(tone.amber, [0, 0, 0], [0, 0, 0], [1, 0.74, 1]), board, 16);
  ring(mesh.place(tone.ink, [-0.52, -0.22, 0.04]), [0, 0.13], 0.04, 8);

  for (const [x, y, color] of dabs) {
    const dab = mesh.place(color, [x, y, 0.06], [0, 0, 0], [0.15, 0.13, 0.07]);

    sphere(dab, 1, () => color);
  }
}

function patch(center: Point) {
  const near = peaks.some(
    (peak) => peak[0] * center[0] + peak[1] * center[1] + peak[2] * center[2] > 0.93,
  );

  return near ? tone.ink : tone.paper;
}
