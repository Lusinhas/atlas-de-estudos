import type { Mesh } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { box, lathe, type Profile, quarter, ring } from "~/ui/scene/solids";

const ink = tone.ink | finish.flat;

const crown: Profile = [
  [0, -0.45],
  [0.48, -0.45],
  [0.58, -0.05],
  [0, -0.05],
];

const tassel: Profile = [
  [0, -0.16],
  [0.09, -0.15],
  [0.06, 0.1],
  [0, 0.14],
];

const keys = [-0.39, -0.13, 0.13, 0.39];
const rows = [0.1, -0.18, -0.46, -0.74];

export function cap(mesh: Mesh) {
  lathe(mesh.place(tone.wash, [0, 0, 0], [-quarter, 0, 0]), crown, 24);
  box(mesh.place(tone.paper, [0, 0, 0], [0, quarter / 2, 0]), 1.7, 0.09, 1.7);
  ring(mesh.place(ink, [0, 0.07, 0], [-quarter, 0, 0]), [0, 0.09], 0.06, 16);
  box(mesh.place(tone.accent, [0.58, 0.07, 0]), 1.14, 0.03, 0.05);
  box(mesh.place(tone.accent, [1.17, -0.2, 0]), 0.05, 0.52, 0.05);
  lathe(mesh.place(tone.accent, [1.17, -0.5, 0], [-quarter, 0, 0]), tassel, 12);
}

export function calculator(mesh: Mesh) {
  box(mesh.place(tone.wash), 1.2, 1.75, 0.2);
  box(mesh.place(tone.paper | finish.flat, [0, 0.56, 0.105]), 0.94, 0.36, 0.012);

  for (const x of [0.12, 0.25, 0.38]) {
    box(mesh.place(ink | finish.minor, [x, 0.56, 0.112]), 0.07, 0.18, 0.006);
  }

  for (const [column, x] of keys.entries()) {
    for (const [row, y] of rows.entries()) {
      const color = column === 3 && row === 3 ? tone.accent : tone.paper;

      box(mesh.place(color, [x, y, 0.12]), 0.2, 0.18, 0.06);
    }
  }
}
