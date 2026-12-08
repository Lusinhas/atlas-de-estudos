import type { Mesh, Point } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { box, drum, lathe, leaves, quarter, tube } from "~/ui/scene/solids";

const ink = tone.ink | finish.flat;
const pages = tone.paper | finish.minor;
const ribbon = tone.wash | finish.minor;
const upright = [quarter, 0, 0] as const;

export function book(mesh: Mesh) {
  for (const side of [-1, 1]) {
    const cover = side < 0 ? tone.tint | finish.minor : tone.tint;

    box(mesh.place(cover, [0.03, 0, side * 0.335]), 1.44, 2.04, 0.07);
  }

  mesh.place(tone.tint, [-0.69, 0, 0], [0, 0, 0], [0.42, 1, 1]);
  lathe(mesh, drum(1.02, 0.37), 12, Math.PI, Math.PI, 1);
  bands(mesh, [0.7, -0.7]);
  leaves(mesh.place(pages, [0.03, 0, 0], upright), 1.36, 0.6, 1.94);
  box(mesh.place(tone.paper | finish.flat, [0.1, 0.42, 0.375]), 0.8, 0.36, 0.012);
  mesh.line([-0.22, 0.04, 0.007], [0.22, 0.04, 0.007], 1);
  mesh.line([-0.22, -0.07, 0.007], [0.1, -0.07, 0.007]);
  box(mesh.place(ribbon, [0.36, -1.1, 0.06], [0, 0, 0.12]), 0.12, 0.34, 0.016);
}

function bands(mesh: Mesh, heights: number[]) {
  const point = (angle: number, y: number): Point => [
    0.375 * Math.sin(angle),
    y,
    0.375 * Math.cos(angle),
  ];

  for (const y of heights) {
    for (let step = 0; step < 8; step++) {
      const [from, to] = [step, step + 1].map(
        (index) => Math.PI + (index * Math.PI) / 8,
      );

      mesh.line(point(from, y), point(to, y), 1);
    }
  }
}

export function notebook(mesh: Mesh) {
  box(mesh.place(tone.wash | finish.minor, [0, 0, -0.17]), 1.4, 1.9, 0.05);
  leaves(mesh.place(pages, [0.04, 0, 0], upright), 1.3, 0.28, 1.82);
  box(mesh.place(tone.tint, [0, 0, 0.17]), 1.4, 1.9, 0.05);
  box(mesh.place(tone.paper | finish.flat, [0.1, 0.45, 0.2]), 0.66, 0.3, 0.012);
  mesh.line([-0.2, 0, 0.007], [0.2, 0, 0.007], 1);
  box(mesh.place(ink, [0.52, 0, 0]), 0.08, 1.92, 0.42);

  for (let index = 0; index < 9; index++) {
    const height = -0.82 + index * 0.205;

    tube(mesh.place(ink, [-0.66, height, 0], [-quarter, 0, 0]), 0.19, 0.022, 12);
  }
}
