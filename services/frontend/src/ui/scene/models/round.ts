import {
  box,
  lathe,
  type Mesh,
  type Point,
  type Profile,
  quarter,
  ring,
  tube,
} from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

const dial: Profile = [
  [0, -0.2],
  [0.92, -0.2, tone.area],
  [1, -0.12],
  [1, 0.12],
  [0.94, 0.2, tone.metal],
  [0.8, 0.2],
  [0.8, 0.15, tone.paper],
  [0, 0.15],
];

const dart: Profile = [
  [0, -0.08],
  [0.035, 0.04, tone.metal],
  [0.07, 0.14],
  [0.07, 0.46],
  [0.03, 0.5, tone.ink],
  [0.03, 0.9],
  [0, 0.92],
];

const flight: Profile = [
  [0, 0.66],
  [0.19, 0.78],
  [0.19, 0.96],
  [0, 0.96],
];

export function stopwatch(mesh: Mesh) {
  lathe(mesh.place(tone.area), dial, 20);
  box(mesh.place(tone.ink, [0, 0.24, 0.17]), 0.08, 0.5, 0.03);
  box(mesh.place(tone.area, [0.22, 0.12, 0.18], [0, 0, -1.05]), 0.06, 0.52, 0.03);
  ring(mesh.place(tone.ink, [0, 0, 0.17]), [0, 0.08], 0.05, 8);

  for (let hour = 0; hour < 12; hour++) {
    const angle = (hour * Math.PI) / 6;
    const at: Point = [0.68 * Math.sin(angle), 0.68 * Math.cos(angle), 0.16];

    box(mesh.place(tone.ink, at, [0, 0, -angle]), 0.05, hour % 3 ? 0.09 : 0.16, 0.02);
  }

  crown(mesh);
}

export function target(mesh: Mesh) {
  const radii = [1, 0.8, 0.6, 0.4, 0.2, 0];

  for (let index = 0; index < 5; index++) {
    const color = index % 2 ? tone.paper : tone.area;

    ring(mesh.place(color), [radii[index + 1], radii[index]], 0.2, 24);
  }

  const aim: Point = [-0.5, 0.75, 0];

  lathe(mesh.place(tone.metal, [0.04, 0.03, 0.08], aim), dart, 6);
  lathe(mesh.place(tone.deep, [0.04, 0.03, 0.08], aim), flight, 4);
}

function crown(mesh: Mesh) {
  const upright: Point = [-quarter, 0, 0];

  ring(mesh.place(tone.metal, [0, 1.07, 0], upright), [0, 0.09], 0.16, 8);
  ring(mesh.place(tone.metal, [0, 1.2, 0], upright), [0, 0.18], 0.12, 10);
  tube(mesh.place(tone.metal, [0, 1.4, 0]), 0.13, 0.04, 10);

  const side: Point = [-quarter, 0, -quarter / 2];
  ring(mesh.place(tone.metal, [0.74, 0.74, 0], side), [0, 0.07], 0.2, 8);
}
