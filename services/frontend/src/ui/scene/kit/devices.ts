import {
  box,
  lathe,
  type Mesh,
  type Point,
  type Profile,
  ring,
  spot,
} from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

const shell: Profile = [
  [0, -0.12],
  [0.88, -0.12],
  [1, -0.03],
  [1, 0.03],
  [0.88, 0.12],
  [0, 0.12],
];

const hinge: Point = [0, -0.43, -0.38];
const lean = -0.28;

export function laptop(mesh: Mesh) {
  const lid = (offset: Point) => spot(hinge, 0, lean, offset);
  const tilt: Point = [lean, 0, 0];

  box(mesh.place(tone.metal, [0, -0.47, 0.22]), 1.8, 0.08, 1.2);
  box(mesh.place(tone.ink, [0, -0.425, 0.08]), 1.54, 0.02, 0.6);
  box(mesh.place(tone.line, [0, -0.425, 0.58]), 0.5, 0.02, 0.26);
  box(mesh.place(tone.metal, lid([0, 0.6, 0.03]), tilt), 1.8, 1.2, 0.06);
  box(mesh.place(tone.area, lid([0, 0.62, 0.065]), tilt), 1.6, 1, 0.02);

  for (const [row, length] of [0.9, 0.6, 0.75].entries()) {
    const y = 0.88 - row * 0.22;

    box(
      mesh.place(tone.light, lid([-0.62 + length / 2, y, 0.08]), tilt),
      length,
      0.09,
      0.01,
    );
  }
}

export function phone(mesh: Mesh) {
  box(mesh.place(tone.metal), 0.92, 1.76, 0.12);
  box(mesh.place(tone.area, [0, -0.04, 0.065]), 0.8, 1.46, 0.02);
  box(mesh.place(tone.ink, [0, 0.79, 0.07]), 0.22, 0.05, 0.02);

  for (const [index, y] of [0.42, 0.06].entries()) {
    box(mesh.place(tone.light, [index ? 0.06 : -0.06, y, 0.08]), 0.6, 0.26, 0.02);
  }

  box(mesh.place(tone.deep, [0, -0.44, 0.08]), 0.46, 0.18, 0.02);
}

export function bubble(mesh: Mesh) {
  const flat: Point = [0, 0, 0];
  const corner: Point = [0, 0, 0.785];

  lathe(mesh.place(tone.area, [0.42, 0.44, -0.26], flat, [0.56, 0.42, 1]), shell, 14);
  box(mesh.place(tone.area, [0.78, 0.06, -0.26], corner), 0.2, 0.2, 0.18);
  lathe(mesh.place(tone.paper, [-0.12, -0.08, 0.1], flat, [0.84, 0.6, 1]), shell, 14);
  box(mesh.place(tone.paper, [-0.58, -0.62, 0.1], corner), 0.26, 0.26, 0.22);

  for (const x of [-0.42, -0.12, 0.18]) {
    ring(mesh.place(tone.ink, [x, -0.08, 0.23]), [0, 0.085], 0.04, 8);
  }
}
