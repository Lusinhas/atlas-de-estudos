import type { Contact } from "~/ui/scene/floor";
import { type Model, span, stride } from "~/ui/scene/geometry";
import type { Rig } from "~/ui/scene/motion";

export type Cloud = Float32Array;

export function sweep(setup: Rig, shape: Model, shadow?: Contact): Cloud {
  const turning = !setup.still && setup.rate > 0;
  const points: number[] = [];
  const add = (x: number, y: number, z: number) => {
    points.push(
      ...(turning ? circle(Math.hypot(x, z), y) : spin([x, y, z], setup.opening)),
    );
  };
  const { surface, lines } = shape;

  for (let vertex = 0; vertex < surface.length; vertex += stride) {
    add(surface[vertex], surface[vertex + 1], surface[vertex + 2]);
  }

  for (let segment = 0; segment < lines.length; segment += span) {
    add(lines[segment], lines[segment + 1], lines[segment + 2]);
    add(lines[segment + 3], lines[segment + 4], lines[segment + 5]);
  }

  points.push(...rim(shadow));

  return tilt(Float32Array.from(points), setup.pitch);
}

function circle(radius: number, y: number) {
  const outer = radius / Math.cos(Math.PI / 8);

  return Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;

    return [outer * Math.cos(angle), y, outer * Math.sin(angle)];
  }).flat();
}

function spin([x, y, z]: number[], angle: number) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];

  return [cos * x + sin * z, y, cos * z - sin * x];
}

function rim(shadow?: Contact) {
  if (!shadow?.strength) {
    return [];
  }

  const { matrix } = shadow;
  const corners = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ];

  return corners.flatMap(([u, v]) => [
    matrix[12] + matrix[0] * u,
    matrix[13],
    matrix[14] + matrix[10] * v,
  ]);
}

function tilt(points: Float32Array, pitch: number) {
  const [cos, sin] = [Math.cos(pitch), Math.sin(pitch)];

  for (let index = 0; index < points.length; index += 3) {
    const [y, z] = [points[index + 1], points[index + 2]];

    points[index + 1] = cos * y - sin * z;
    points[index + 2] = sin * y + cos * z;
  }

  return points;
}
