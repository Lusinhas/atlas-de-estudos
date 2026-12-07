import { box, type Mesh, quarter, tube } from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

export function book(mesh: Mesh) {
  for (const depth of [-0.34, 0.34]) {
    box(mesh.place(tone.area, [0.02, 0, depth]), 1.46, 2.04, 0.08);
  }

  box(mesh.place(tone.deep, [-0.71, 0, 0]), 0.08, 2.04, 0.76);
  box(mesh.place(tone.paper, [0.02, 0, 0]), 1.38, 1.92, 0.6);
  box(mesh.place(tone.light, [0.06, 0.45, 0.385]), 0.86, 0.34, 0.02);
  box(mesh.place(tone.white, [0.28, -1.12, 0], [0, 0, 0.15]), 0.13, 0.36, 0.03);

  for (const height of [-0.62, 0.62]) {
    box(mesh.place(tone.light, [-0.75, height, 0]), 0.02, 0.1, 0.78);
  }
}

export function notebook(mesh: Mesh) {
  box(mesh.place(tone.deep, [0, 0, -0.17]), 1.4, 1.9, 0.06);
  box(mesh.place(tone.paper, [0.03, 0, 0]), 1.32, 1.84, 0.28);
  box(mesh.place(tone.area, [0, 0, 0.17]), 1.4, 1.9, 0.06);
  box(mesh.place(tone.paper, [0.06, 0.45, 0.205]), 0.72, 0.3, 0.02);
  box(mesh.place(tone.ink, [0.5, 0, 0]), 0.1, 1.92, 0.42);

  for (let index = 0; index < 8; index++) {
    const height = -0.79 + index * 0.225;

    tube(mesh.place(tone.metal, [-0.66, height, 0], [-quarter, 0, 0]), 0.2, 0.03, 8);
  }
}

export function clipboard(mesh: Mesh) {
  box(mesh.place(tone.area), 1.5, 2, 0.08);
  box(mesh.place(tone.paper, [0, -0.1, 0.05]), 1.3, 1.7, 0.02);
  box(mesh.place(tone.metal, [0, 0.86, 0.09]), 0.62, 0.24, 0.12);
  tube(mesh.place(tone.metal, [0, 0.98, 0.09]), 0.17, 0.04, 8, Math.PI);

  for (const height of [0.4, -0.05, -0.5]) {
    check(mesh, -0.38, height);
    box(mesh.place(tone.ink, [0.15, height, 0.07]), 0.6, 0.07, 0.02);
  }
}

function check(mesh: Mesh, x: number, y: number) {
  stroke(mesh, x - 0.09, y - 0.04, 0.15, -0.79);
  stroke(mesh, x + 0.04, y + 0.02, 0.29, 0.84);
}

function stroke(mesh: Mesh, x: number, y: number, length: number, angle: number) {
  box(mesh.place(tone.deep, [x, y, 0.07], [0, 0, angle]), length, 0.07, 0.02);
}
