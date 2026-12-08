import type { Mesh, Point } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { box, lathe, type Profile, quarter, ring, turn } from "~/ui/scene/solids";

const prism: Profile = [
  [0, -0.45],
  [1, -0.45],
  [1, 0.45],
  [0, 0.45],
];

const stand: Profile = [
  [0, -0.95],
  [0.5, -0.95],
  [0.5, -0.91],
  [0.4, -0.82],
  [0.1, -0.78],
  [0, -0.78],
];

const pan: Profile = [
  [0, -0.08],
  [0.18, -0.08],
  [0.36, 0.04],
  [0.32, 0.05],
  [0, -0.03],
];

const mound: Profile = [
  [0, -0.12],
  [0.55, -0.12],
  [0.4, 0.02],
  [0, 0.06],
];

const upright: Point = [-quarter, 0, 0];
const corner: Point = [0, 0, quarter / 2];
const flat: Point = [0, 0, 0];
const gable: Point = [1, 0.34, 1];

export function temple(mesh: Mesh) {
  box(mesh.place(tone.paper | finish.minor, [0, -0.8, 0]), 1.9, 0.12, 1);
  box(mesh.place(tone.wash, [0, -0.69, 0]), 1.76, 0.1, 0.9);

  for (const x of [-0.66, -0.22, 0.22, 0.66]) {
    ring(mesh.place(tone.paper, [x, -0.14, 0], upright), [0, 0.13], 1, 24, 0);
  }

  box(mesh.place(tone.wash, [0, 0.42, 0]), 1.8, 0.14, 0.9);
  lathe(mesh.place(tone.tint, [0, 0.66, 0], flat, gable), prism, 3, turn, quarter);
}

export function scales(mesh: Mesh) {
  lathe(mesh.place(tone.wash | finish.minor, [0, 0, 0], upright), stand, 40);
  ring(mesh.place(tone.wash, [0, -0.12, 0], upright), [0, 0.06], 1.36, 16, 0);
  ring(mesh.place(tone.paper, [0, 0.62, 0], upright), [0, 0.1], 0.12, 20);
  box(mesh.place(tone.wash, [0, 0.52, 0]), 1.8, 0.07, 0.08);

  for (const x of [-0.82, 0.82]) {
    mesh.place(tone.wash, [x, 0.25, 0]).line([0, 0.27, 0], [0, -0.27, 0], 1);
    lathe(mesh.place(tone.accent, [x, -0.02, 0], upright), pan, 32);
  }
}

export function signpost(mesh: Mesh) {
  lathe(mesh.place(tone.wash | finish.minor, [0, -0.95, 0], upright), mound, 32);
  box(mesh.place(tone.paper), 0.12, 1.85, 0.12);
  arrow(mesh, 0.6, 1, tone.accent);
  arrow(mesh, 0.18, -1, tone.paper);
  arrow(mesh, -0.24, 1, tone.wash);
}

function arrow(mesh: Mesh, y: number, side: number, color: number) {
  box(mesh.place(color, [side * 0.44, y, side * 0.08]), 0.78, 0.22, 0.05);
  box(mesh.place(color, [side * 0.88, y, side * 0.08], corner), 0.16, 0.16, 0.05);
}
