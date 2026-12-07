import {
  lathe,
  type Mesh,
  type Point,
  type Profile,
  quarter,
  ring,
  sphere,
  tube,
} from "~/ui/scene/geometry";
import { tone } from "~/ui/scene/palette";

const tilt = 0.41;
const degree = Math.PI / 180;

const stand: Profile = [
  [0, -0.07],
  [0.5, -0.07],
  [0.44, 0.04],
  [0.12, 0.08],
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

export function globe(mesh: Mesh) {
  const axis: Point = [0, 0, tilt];
  const upright: Point = [-quarter, 0, 0];
  const meridian = mesh.place(tone.metal, [0, 0.15, 0], axis);

  tube(meridian, 1.17, 0.075, 24, Math.PI + tilt, -quarter - tilt);
  sphere(mesh.place(tone.area, [0, 0.15, 0], axis), 3, shore);
  ring(mesh.place(tone.metal, [0, -1.11, 0], upright), [0, 0.07], 0.2, 6);
  lathe(mesh.place(tone.metal, [0, -1.27, 0], upright), stand, 12);
}

function shore(point: Point) {
  const land = continents.some(
    ({ center, limit }) =>
      point[0] * center[0] + point[1] * center[1] + point[2] * center[2] > limit,
  );

  return land ? tone.paper : tone.area;
}

function direction(latitude: number, longitude: number): Point {
  const radius = Math.cos(latitude);

  return [
    radius * Math.cos(longitude),
    Math.sin(latitude),
    radius * Math.sin(longitude),
  ];
}
