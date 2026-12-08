import type { Mesh, Point } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { box, lathe, type Profile, quarter, ring, tube, turn } from "~/ui/scene/solids";

const ink = tone.ink | finish.flat;

const prism: Profile = [
  [0.17, -0.74],
  [0.17, 0.6],
];

const point: Profile = [
  [0, -1.2],
  [0.03, -1.14, ink],
  [0.065, -1.04, tone.paper],
  [0.15, -0.74],
  [0, -0.74],
];

const ferrule: Profile = [
  [0, 0.58],
  [0.18, 0.58, tone.wash],
  [0.18, 0.86],
  [0.16, 0.86, tone.paper],
  [0.16, 1.04],
  [0.13, 1.1],
  [0, 1.12],
];

const grip: Profile = [
  [0, 0],
  [0.09, 0, tone.wash],
  [0.09, 0.2],
  [0.13, 0.24, tone.accent],
  [0.13, 0.92],
  [0.1, 0.98],
  [0, 0.98],
];

export function pencil(mesh: Mesh) {
  const slant: Point = [-quarter, 0, -quarter / 2];

  lathe(mesh.place(tone.tint, [0, 0, 0], slant), prism, 6, turn, Math.PI / 6);
  lathe(mesh.place(tone.paper, [0, 0, 0], slant), point, 18);
  lathe(mesh.place(tone.wash, [0, 0, 0], slant), ferrule, 18);

  for (const z of [0.66, 0.72, 0.78]) {
    for (let step = 0; step < 16; step++) {
      const [from, to] = [step, step + 1].map((index) => (index * Math.PI) / 8);
      const ring = (angle: number): Point => [
        0.186 * Math.cos(angle),
        0.186 * Math.sin(angle),
        z,
      ];

      mesh.line(ring(from), ring(to));
    }
  }
}

export function magnifier(mesh: Mesh) {
  const slant: Point = [-quarter, 0, -quarter * 1.5];

  lathe(mesh.place(tone.wash, [0.24, -0.24, 0], slant), grip, 16);
  ring(mesh.place(tone.wash, [-0.3, 0.3, 0]), [0.6, 0.76], 0.18, 40);
  ring(mesh.place(tone.paper, [-0.3, 0.3, 0]), [0, 0.61], 0.06, 40);

  for (const angle of [2.1, 2.45]) {
    const [x, y] = [Math.cos(angle) * 0.42, Math.sin(angle) * 0.42];

    mesh.line([x, y, 0.04], [x * 0.7, y * 0.7, 0.04], 1);
  }
}

export function padlock(mesh: Mesh) {
  box(mesh.place(tone.tint, [0, -0.32, 0]), 1.08, 0.92, 0.5);
  tube(mesh.place(tone.wash, [0, 0.42, 0]), 0.42, 0.11, 20, Math.PI);

  for (const x of [-0.42, 0.42]) {
    ring(mesh.place(tone.wash, [x, 0.29, 0], [-quarter, 0, 0]), [0, 0.11], 0.26, 16, 0);
  }

  ring(mesh.place(ink, [0, -0.26, 0.26]), [0, 0.09], 0.04, 16);
  box(mesh.place(ink, [0, -0.4, 0.26]), 0.07, 0.2, 0.04);
}

export function gear(mesh: Mesh) {
  ring(mesh.place(tone.wash), [0.3, 0.78], 0.32, 32);
  ring(mesh.place(tone.accent), [0.18, 0.36], 0.46, 24);

  for (let index = 0; index < 8; index++) {
    const angle = (index * Math.PI) / 4;
    const at: Point = [0.84 * Math.cos(angle), 0.84 * Math.sin(angle), 0];

    box(mesh.place(tone.wash, at, [0, 0, angle]), 0.26, 0.3, 0.32);
  }
}
