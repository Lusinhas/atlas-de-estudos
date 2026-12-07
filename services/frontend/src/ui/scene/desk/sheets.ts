import { box, type Mesh, type Point } from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

const layers = [
  { at: [0.2, 0.14, -0.16], roll: 0.16, color: tone.line },
  { at: [0.1, 0.07, -0.08], roll: 0.08, color: tone.paper },
  { at: [0, 0, 0], roll: 0, color: tone.white },
] as const;

export function papers(mesh: Mesh) {
  for (const { at, roll, color } of layers) {
    box(mesh.place(color, at, [0, 0, roll]), 1.3, 1.7, 0.03);
  }

  box(mesh.place(tone.area, [-0.18, 0.62, 0.025]), 0.7, 0.12, 0.02);

  for (const [height, length] of [
    [0.3, 0.9],
    [0.08, 0.75],
    [-0.14, 0.9],
    [-0.36, 0.55],
  ]) {
    const start = -0.12 - (0.9 - length) / 2;

    box(mesh.place(tone.ink, [start, height, 0.025]), length, 0.07, 0.02);
  }

  mark(mesh, [0.32, -0.58, 0.03]);
}

function mark(mesh: Mesh, [x, y, z]: Point) {
  box(mesh.place(tone.leaf, [x - 0.1, y + 0.02, z], [0, 0, -0.79]), 0.2, 0.09, 0.03);
  box(mesh.place(tone.leaf, [x + 0.08, y + 0.12, z], [0, 0, 0.9]), 0.4, 0.09, 0.03);
}
