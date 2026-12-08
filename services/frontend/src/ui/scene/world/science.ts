import type { Mesh, Point } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { lathe, type Profile, quarter, ring, sphere, tube } from "~/ui/scene/solids";

const ink = tone.ink | finish.flat;
const upright: Point = [-quarter, 0, 0];
const flat: Point = [0, 0, 0];

const liquid: Profile = [
  [0, -0.8],
  [0.62, -0.8],
  [0.72, -0.7],
  [0.574, -0.42],
  [0, -0.42],
];

const neck: Profile = [
  [0.574, -0.42],
  [0.46, -0.2],
  [0.3, 0.12],
  [0.24, 0.3],
  [0.22, 0.72],
  [0.3, 0.75],
  [0.3, 0.86],
  [0, 0.86],
];

const screw: Profile = [
  [0, -0.98],
  [0.12, -0.98, ink],
  [0.2, -0.88, tone.wash],
  [0.29, -0.84],
  [0.32, -0.77],
  [0.28, -0.7],
  [0.32, -0.63],
  [0.28, -0.56],
  [0.32, -0.49],
  [0.3, -0.45],
  [0, -0.45],
];

const beads = [
  [0.04, 1.06, 0.09],
  [-0.1, 1.26, 0.07],
  [0.08, 1.42, 0.05],
];

export function flask(mesh: Mesh) {
  lathe(mesh.place(tone.accent, flat, upright), liquid, 40);
  lathe(mesh.place(tone.paper, flat, upright), neck, 40);

  for (const [x, y, size] of beads) {
    sphere(
      mesh.place(tone.paper, [x, y, 0], flat, [size, size, size]),
      2,
      () => tone.paper,
    );
  }
}

export function magnet(mesh: Mesh) {
  tube(mesh.place(tone.tint), 0.45, 0.2, 32, Math.PI, Math.PI);

  for (const x of [-0.45, 0.45]) {
    ring(mesh.place(tone.tint, [x, 0.3, 0], upright), [0, 0.2], 0.6, 32, 0);
    ring(mesh.place(tone.wash, [x, 0.75, 0], upright), [0, 0.2], 0.3, 32, 0);
  }
}

export function bulb(mesh: Mesh) {
  sphere(
    mesh.place(tone.tint, [0, 0.2, 0], flat, [0.62, 0.66, 0.62]),
    3,
    () => tone.tint,
  );
  lathe(mesh.place(tone.wash | finish.minor, flat, upright), screw, 32);
  mesh.place(tone.wash, [0, 0.2, 0]);

  for (const angle of [-1, -0.5, 0, 0.5, 1]) {
    const [x, y] = [Math.sin(angle), Math.cos(angle)];

    mesh.line([x * 0.8, y * 0.84, 0], [x * 1.02, y * 1.06, 0], 1.2);
  }
}
