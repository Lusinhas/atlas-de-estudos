import {
  box,
  lathe,
  type Mesh,
  type Point,
  type Profile,
  quarter,
  ring,
  tube,
  turn,
} from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

const shaft: Profile = [
  [0, -1.2],
  [0.06, -1.06, tone.ink],
  [0.17, -0.74, tone.paper],
  [0.17, 0.58, tone.area],
  [0.19, 0.6, tone.metal],
  [0.19, 0.84, tone.metal],
  [0.16, 0.86, tone.deep],
  [0.16, 1.08, tone.deep],
  [0, 1.12, tone.deep],
];

const grip: Profile = [
  [0, 0],
  [0.09, 0, tone.metal],
  [0.09, 0.2, tone.metal],
  [0.13, 0.24, tone.area],
  [0.13, 0.92, tone.area],
  [0.1, 0.98, tone.deep],
  [0, 0.98, tone.deep],
];

const shell: Profile = [
  [0, -0.27],
  [0.9, -0.27],
  [1, -0.18],
  [1, 0.18],
  [0.9, 0.27],
  [0, 0.27],
];

export function pencil(mesh: Mesh) {
  lathe(mesh.place(tone.ink, [0, 0, 0], [-quarter, 0, -quarter / 2]), shaft, 6);
}

export function magnifier(mesh: Mesh) {
  const slant: Point = [-quarter, 0, -quarter * 1.5];

  lathe(mesh.place(tone.metal, [0.24, -0.24, 0], slant), grip, 8);
  ring(mesh.place(tone.metal, [-0.3, 0.3, 0]), [0.6, 0.76], 0.18, 20);
  ring(mesh.place(tone.light, [-0.3, 0.3, 0]), [0, 0.6], 0.05, 20);
  box(mesh.place(tone.white, [-0.55, 0.55, 0.035], [0, 0, -0.785]), 0.08, 0.3, 0.01);
}

export function padlock(mesh: Mesh) {
  const body = mesh.place(tone.area, [0, -0.32, 0], [0, 0, 0], [0.7, 0.56, 1]);

  lathe(body, shell, 8, turn, Math.PI / 8);
  tube(mesh.place(tone.metal, [0, 0.42, 0]), 0.42, 0.11, 10, Math.PI);

  for (const x of [-0.42, 0.42]) {
    ring(mesh.place(tone.metal, [x, 0.29, 0], [-quarter, 0, 0]), [0, 0.11], 0.26, 6, 0);
  }

  ring(mesh.place(tone.ink, [0, -0.26, 0.27]), [0, 0.09], 0.04, 8);
  box(mesh.place(tone.ink, [0, -0.4, 0.27]), 0.07, 0.2, 0.04);
}

export function gear(mesh: Mesh) {
  ring(mesh.place(tone.area), [0.3, 0.78], 0.32, 16);
  ring(mesh.place(tone.deep), [0.44, 0.6], 0.36, 16);
  ring(mesh.place(tone.metal), [0.18, 0.36], 0.46, 12);

  for (let index = 0; index < 8; index++) {
    const angle = (index * Math.PI) / 4;
    const at = [0.84 * Math.cos(angle), 0.84 * Math.sin(angle), 0] as const;

    box(mesh.place(tone.area, at, [0, 0, angle]), 0.26, 0.3, 0.32);
  }
}
