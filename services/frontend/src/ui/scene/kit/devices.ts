import { type Mesh, type Point, spot } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { box, lathe, type Profile, ring } from "~/ui/scene/solids";

const ink = tone.ink | finish.flat;
const screen = tone.paper | finish.flat;

const shell: Profile = [
  [0, -0.12],
  [0.88, -0.12],
  [1, -0.04],
  [1, 0.04],
  [0.88, 0.12],
  [0, 0.12],
];

const hinge: Point = [0, -0.43, -0.38];
const lean = -0.28;

export function laptop(mesh: Mesh) {
  const lid = (offset: Point) => spot(hinge, 0, lean, offset);
  const tilt: Point = [lean, 0, 0];

  box(mesh.place(tone.wash, [0, -0.47, 0.22]), 1.8, 0.08, 1.2);
  mesh.line([-0.78, 0.04, -0.52], [-0.78, 0.04, -0.06]);
  mesh.line([0.78, 0.04, -0.52], [0.78, 0.04, -0.06]);

  for (const z of [-0.52, -0.37, -0.21, -0.06]) {
    mesh.line([-0.78, 0.04, z], [0.78, 0.04, z]);
  }

  box(mesh.place(tone.paper, [0, -0.428, 0.6]), 0.5, 0.006, 0.26);

  box(mesh.place(tone.wash, lid([0, 0.6, 0.03]), tilt), 1.8, 1.2, 0.06);
  box(mesh.place(screen, lid([0, 0.62, 0.062]), tilt), 1.6, 1, 0.006);
  box(
    mesh.place(tone.accent | finish.flat, lid([-0.26, 0.86, 0.066]), tilt),
    0.9,
    0.1,
    0.004,
  );

  for (const [row, length] of [0.6, 0.75, 0.45].entries()) {
    const at = lid([-0.71 + length / 2, 0.64 - row * 0.18, 0.066]);

    box(mesh.place(ink, at, tilt), length, 0.05, 0.004);
  }
}

export function phone(mesh: Mesh) {
  box(mesh.place(tone.wash), 0.92, 1.76, 0.12);
  box(mesh.place(screen, [0, -0.03, 0.062]), 0.8, 1.5, 0.006);
  box(mesh.place(ink, [0, 0.8, 0.064]), 0.2, 0.04, 0.004);
  box(mesh.place(tone.accent | finish.flat, [0.08, 0.42, 0.068]), 0.56, 0.24, 0.006);
  box(mesh.place(tone.paper, [-0.08, 0.06, 0.068]), 0.56, 0.24, 0.006);
  box(mesh.place(tone.paper, [0, -0.5, 0.068]), 0.5, 0.14, 0.006);
}

export function bubble(mesh: Mesh) {
  const flat: Point = [0, 0, 0];
  const corner: Point = [0, 0, 0.785];

  lathe(mesh.place(tone.tint, [0.42, 0.44, -0.26], flat, [0.56, 0.42, 1]), shell, 40);
  box(mesh.place(tone.tint, [0.78, 0.06, -0.26], corner), 0.2, 0.2, 0.18);
  lathe(mesh.place(tone.paper, [-0.12, -0.08, 0.1], flat, [0.84, 0.6, 1]), shell, 40);
  box(mesh.place(tone.paper, [-0.58, -0.62, 0.1], corner), 0.26, 0.26, 0.22);

  for (const x of [-0.42, -0.12, 0.18]) {
    ring(mesh.place(ink, [x, -0.08, 0.23]), [0, 0.085], 0.04, 20);
  }
}
