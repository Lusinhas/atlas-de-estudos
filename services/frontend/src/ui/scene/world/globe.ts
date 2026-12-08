import type { Mesh, Point } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { lathe, type Profile, quarter, ring, sphere, tube } from "~/ui/scene/solids";

const tilt = 0.41;
const degree = Math.PI / 180;

const stand: Profile = [
  [0, -0.07],
  [0.5, -0.07],
  [0.5, -0.03],
  [0.44, 0.04],
  [0.14, 0.08],
  [0, 0.08],
];

const continents = [
  [50, -100, 24],
  [18, -92, 11],
  [70, -42, 10],
  [-12, -60, 18],
  [-36, -66, 10],
  [50, 15, 13],
  [8, 20, 20],
  [-20, 27, 12],
  [50, 90, 30],
  [22, 79, 10],
  [62, 135, 16],
  [-25, 134, 12],
].map(([latitude, longitude, size]) => ({
  center: direction(latitude * degree, longitude * degree),
  limit: Math.cos(size * degree),
}));

const base = tone.wash | finish.minor;

export function globe(mesh: Mesh) {
  const axis: Point = [0, 0, tilt];
  const upright: Point = [-quarter, 0, 0];

  tube(
    mesh.place(tone.wash, [0, 0.15, 0], axis),
    1.17,
    0.05,
    48,
    Math.PI + tilt,
    -quarter - tilt,
  );
  sphere(mesh.place(tone.paper, [0, 0.15, 0], axis), 3, shore);
  grid(mesh);
  ring(mesh.place(base, [0, -1.11, 0], upright), [0, 0.06], 0.2, 16);
  lathe(mesh.place(base, [0, -1.27, 0], upright), stand, 40);
}

function grid(mesh: Mesh) {
  const steps = 48;

  for (let index = 0; index < steps; index++) {
    const [from, to] = [index, index + 1].map((step) => (step / steps) * Math.PI * 2);

    mesh.line(circle(0, from), circle(0, to));

    for (const longitude of [0, Math.PI / 3, (Math.PI * 2) / 3]) {
      mesh.line(meridian(longitude, from), meridian(longitude, to));
    }
  }
}

function circle(latitude: number, angle: number): Point {
  const radius = Math.cos(latitude) * 1.003;

  return [
    radius * Math.cos(angle),
    Math.sin(latitude) * 1.003,
    radius * Math.sin(angle),
  ];
}

function meridian(longitude: number, angle: number): Point {
  const [x, y] = [Math.cos(angle) * 1.003, Math.sin(angle) * 1.003];

  return [x * Math.cos(longitude), y, x * Math.sin(longitude)];
}

function shore(point: Point) {
  const land = continents.some(
    ({ center, limit }) =>
      point[0] * center[0] + point[1] * center[1] + point[2] * center[2] > limit,
  );

  return land ? tone.tint : tone.paper;
}

function direction(latitude: number, longitude: number): Point {
  const radius = Math.cos(latitude);

  return [
    radius * Math.cos(longitude),
    Math.sin(latitude),
    radius * Math.sin(longitude),
  ];
}
