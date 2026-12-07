import type { Mesh, Point } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { box, tube } from "~/ui/scene/solids";

const ink = tone.ink | finish.flat;

const layers = [
  { at: [0.2, 0.14, -0.14], roll: 0.16 },
  { at: [0.1, 0.07, -0.07], roll: 0.08 },
  { at: [0, 0, 0], roll: 0 },
] as const;

export function papers(mesh: Mesh) {
  for (const { at, roll } of layers) {
    box(
      mesh.place(roll ? tone.paper : tone.paper | finish.flat, at, [0, 0, roll]),
      1.3,
      1.7,
      0.02,
    );
  }

  box(mesh.place(ink, [-0.18, 0.64, 0.014]), 0.7, 0.1, 0.008);

  for (const [y, length] of [
    [0.36, 0.9],
    [0.18, 0.75],
    [0, 0.9],
    [-0.18, 0.6],
  ]) {
    mesh.line([-0.5, y, 0.012], [-0.5 + length, y, 0.012]);
  }

  stroke(mesh, [0.22, -0.56, 0.02], 0.2, -0.79);
  stroke(mesh, [0.4, -0.46, 0.02], 0.4, 0.9);
}

export function clipboard(mesh: Mesh) {
  box(mesh.place(tone.wash), 1.5, 2.04, 0.07);
  box(mesh.place(tone.paper | finish.flat, [0, -0.1, 0.042]), 1.3, 1.72, 0.014);
  box(mesh.place(tone.wash, [0, 0.88, 0.08]), 0.66, 0.22, 0.08);
  tube(mesh.place(tone.wash, [0, 0.99, 0.08]), 0.16, 0.035, 12, Math.PI);

  for (const y of [0.4, -0.05, -0.5]) {
    stroke(mesh, [-0.47, y - 0.04, 0.054], 0.15, -0.79);
    stroke(mesh, [-0.34, y + 0.02, 0.054], 0.29, 0.84);
    box(mesh.place(ink, [0.15, y, 0.052]), 0.6, 0.07, 0.008);
  }
}

function stroke(mesh: Mesh, at: Point, length: number, angle: number) {
  box(mesh.place(tone.accent, at, [0, 0, angle]), length, 0.08, 0.016);
}
