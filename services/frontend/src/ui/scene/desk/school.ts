import {
  box,
  lathe,
  type Mesh,
  type Profile,
  quarter,
  ring,
} from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

const crown: Profile = [
  [0, -0.45],
  [0.5, -0.45, tone.deep],
  [0.58, -0.05],
  [0, -0.05],
];

const keys = [-0.39, -0.13, 0.13, 0.39];
const rows = [0.1, -0.18, -0.46, -0.74];

export function cap(mesh: Mesh) {
  lathe(mesh.place(tone.deep, [0, 0, 0], [-quarter, 0, 0]), crown, 12);
  box(mesh.place(tone.area, [0, 0, 0], [0, quarter / 2, 0]), 1.7, 0.09, 1.7);
  ring(mesh.place(tone.amber, [0, 0.07, 0], [-quarter, 0, 0]), [0, 0.09], 0.06, 8);
  box(mesh.place(tone.amber, [0.58, 0.07, 0]), 1.14, 0.03, 0.05);
  box(mesh.place(tone.amber, [1.17, -0.2, 0]), 0.05, 0.52, 0.05);
  box(mesh.place(tone.amber, [1.17, -0.5, 0]), 0.15, 0.24, 0.15);
}

export function calculator(mesh: Mesh) {
  box(mesh.place(tone.area), 1.2, 1.75, 0.2);
  box(mesh.place(tone.light, [0, 0.56, 0.11]), 0.94, 0.36, 0.03);

  for (const x of [0.1, 0.24, 0.38]) {
    box(mesh.place(tone.ink, [x, 0.56, 0.13]), 0.08, 0.2, 0.02);
  }

  for (const [column, x] of keys.entries()) {
    for (const y of rows) {
      const color = column === 3 ? tone.amber : tone.paper;

      box(mesh.place(color, [x, y, 0.12]), 0.2, 0.18, 0.06);
    }
  }
}
