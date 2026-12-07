import type { Mesh, Point } from "~/ui/scene/geometry";

export type Profile = readonly (readonly [number, number, number?])[];

type Flat = readonly [number, number];

export const turn = Math.PI * 2;
export const quarter = Math.PI / 2;

const crease = Math.cos((40 * Math.PI) / 180);

export function lathe(
  mesh: Mesh,
  profile: Profile,
  steps: number,
  arc = turn,
  start = 0,
  axis = 2,
) {
  const facets = arc / steps > Math.acos(crease);
  const bends = normals(profile);
  const angle = (step: number) => start + (arc * step) / steps;

  for (let index = 1; index < profile.length; index++) {
    const tone = profile[index][2];
    const bend = bends[index];

    if (tone !== undefined) {
      mesh.paint(tone);
    }

    for (let step = 0; bend && step < steps; step++) {
      const turns = [angle(step), angle(step + 1)];
      const aim = facets ? [angle(step + 0.5), angle(step + 0.5)] : turns;
      const corners = [
        spin(place(profile[index - 1], turns[0]), axis),
        spin(place(profile[index - 1], turns[1]), axis),
        spin(place(profile[index], turns[1]), axis),
        spin(place(profile[index], turns[0]), axis),
      ];
      const faces = [
        spin(direct(bend[0], aim[0]), axis),
        spin(direct(bend[0], aim[1]), axis),
        spin(direct(bend[1], aim[1]), axis),
        spin(direct(bend[1], aim[0]), axis),
      ];

      mesh.smooth([corners[0], corners[1], corners[2]], [faces[0], faces[1], faces[2]]);
      mesh.smooth([corners[0], corners[2], corners[3]], [faces[0], faces[2], faces[3]]);
    }
  }
}

function spin([a, b, c]: Point, axis: number): Point {
  if (axis === 0) {
    return [c, a, b];
  }

  return axis === 1 ? [b, c, a] : [a, b, c];
}

function place([radius, depth]: Profile[number], angle: number): Point {
  return [radius * Math.cos(angle), radius * Math.sin(angle), depth];
}

function direct([across, along]: Flat, angle: number): Point {
  return [across * Math.cos(angle), across * Math.sin(angle), along];
}

function normals(profile: Profile) {
  const sides = profile.map((point, index) =>
    index === 0 ? undefined : side(profile[index - 1], point),
  );

  return sides.map((own, index) =>
    own ? [blend(own, sides[index - 1]), blend(own, sides[index + 1])] : undefined,
  );
}

function side([r0, z0]: Profile[number], [r1, z1]: Profile[number]): Flat | undefined {
  const length = Math.hypot(r1 - r0, z1 - z0);

  return length > 1e-9 ? [(z1 - z0) / length, (r0 - r1) / length] : undefined;
}

function blend(own: Flat, other: Flat | undefined): Flat {
  if (!other || own[0] * other[0] + own[1] * other[1] < crease) {
    return own;
  }

  const sum = [own[0] + other[0], own[1] + other[1]];
  const length = Math.hypot(sum[0], sum[1]);

  return [sum[0] / length, sum[1] / length];
}
