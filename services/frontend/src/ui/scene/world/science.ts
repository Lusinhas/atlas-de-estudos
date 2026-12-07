import {
  box,
  lathe,
  type Mesh,
  type Profile,
  quarter,
  ring,
  sphere,
  tube,
} from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

const glass: Profile = [
  [0, -0.8],
  [0.62, -0.8, tone.area],
  [0.72, -0.7],
  [0.46, -0.2],
  [0.22, 0.3, tone.light],
  [0.22, 0.72],
  [0.3, 0.76],
  [0.3, 0.86],
  [0, 0.86],
];

const screw: Profile = [
  [0, -0.98],
  [0.12, -0.98, tone.ink],
  [0.2, -0.88],
  [0.29, -0.84, tone.metal],
  [0.32, -0.77],
  [0.28, -0.7],
  [0.32, -0.63],
  [0.28, -0.56],
  [0.32, -0.49],
  [0, -0.49],
];

const upright = [-quarter, 0, 0] as const;

export function flask(mesh: Mesh) {
  lathe(mesh.place(tone.area, [0, 0, 0], upright), glass, 12);

  for (const [x, y, size] of [
    [0.04, 1.06, 0.09],
    [-0.1, 1.26, 0.07],
    [0.08, 1.42, 0.05],
  ]) {
    sphere(mesh.place(tone.white, [x, y, 0], [0, 0, 0], [size, size, size]), 1, white);
  }
}

export function magnet(mesh: Mesh) {
  tube(mesh.place(tone.rose), 0.45, 0.2, 10, Math.PI, Math.PI);

  for (const x of [-0.45, 0.45]) {
    ring(mesh.place(tone.rose, [x, 0.3, 0], upright), [0, 0.2], 0.6, 6, 0);
    ring(mesh.place(tone.metal, [x, 0.75, 0], upright), [0, 0.2], 0.3, 6, 0);
  }
}

export function bulb(mesh: Mesh) {
  sphere(mesh.place(tone.amber, [0, 0.2, 0], [0, 0, 0], [0.62, 0.66, 0.62]), 2, amber);
  lathe(mesh.place(tone.metal, [0, 0, 0], upright), screw, 10);

  for (const angle of [-1, -0.5, 0, 0.5, 1]) {
    const at = [0.98 * Math.sin(angle), 0.2 + 0.98 * Math.cos(angle), 0] as const;

    box(mesh.place(tone.amber, at, [0, 0, -angle]), 0.07, 0.2, 0.05);
  }
}

function white() {
  return tone.white;
}

function amber() {
  return tone.amber;
}
