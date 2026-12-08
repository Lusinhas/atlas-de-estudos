import type { Mesh, Point } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { box, lathe, type Profile, quarter, ring, tube } from "~/ui/scene/solids";

const ink = tone.ink | finish.flat;

const dial: Profile = [
  [0, -0.2],
  [0.92, -0.2],
  [1, -0.1],
  [1, 0.12],
  [0.92, 0.2],
  [0.84, 0.2],
  [0.84, 0.16, tone.paper | finish.flat],
  [0, 0.16],
];

const dart: Profile = [
  [0, -0.08],
  [0.035, 0.04],
  [0.07, 0.14],
  [0.07, 0.46],
  [0.03, 0.5],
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
  lathe(mesh.place(tone.wash), dial, 48);
  box(mesh.place(ink, [0, 0.24, 0.17]), 0.06, 0.5, 0.02);
  box(mesh.place(tone.accent, [0.22, 0.12, 0.175], [0, 0, -1.05]), 0.05, 0.52, 0.02);
  ring(mesh.place(ink, [0, 0, 0.17]), [0, 0.07], 0.05, 16);

  for (let hour = 0; hour < 12; hour++) {
    const angle = (hour * Math.PI) / 6;
    const at: Point = [0.68 * Math.sin(angle), 0.68 * Math.cos(angle), 0.165];

    box(mesh.place(ink, at, [0, 0, -angle]), 0.04, hour % 3 ? 0.08 : 0.15, 0.012);
  }

  crown(mesh);
}

export function target(mesh: Mesh) {
  const radii = [1, 0.8, 0.6, 0.4, 0.2, 0];
  const aim: Point = [-0.5, 0.75, 0];

  for (let index = 0; index < 5; index++) {
    const color = index === 4 ? tone.accent : band(index);

    ring(
      mesh.place(color),
      [radii[index + 1], radii[index]],
      0.2 - index * 0.004,
      48,
      0,
    );
  }

  lathe(mesh.place(ink, [0.04, 0.03, 0.08], aim), dart, 16);
  lathe(mesh.place(tone.paper, [0.04, 0.03, 0.08], aim), flight, 4);
}

function crown(mesh: Mesh) {
  const upright: Point = [-quarter, 0, 0];
  const side: Point = [-quarter, 0, -quarter / 2];

  ring(mesh.place(tone.wash, [0, 1.07, 0], upright), [0, 0.09], 0.16, 16);
  ring(mesh.place(tone.wash, [0, 1.2, 0], upright), [0, 0.18], 0.12, 20);
  tube(mesh.place(tone.wash, [0, 1.4, 0]), 0.13, 0.035, 20);
  ring(mesh.place(tone.wash, [0.74, 0.74, 0], side), [0, 0.07], 0.2, 16);
}

function band(index: number) {
  const color = index % 2 ? tone.paper : tone.wash;

  return index === 1 || index === 2 ? color | finish.minor : color;
}
