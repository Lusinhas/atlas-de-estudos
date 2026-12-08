import type { Mesh } from "~/ui/scene/geometry";
import { lathe, type Profile, turn } from "./lathe";

export function ring(
  mesh: Mesh,
  [inner, outer]: readonly [number, number],
  depth: number,
  steps: number,
  start = Math.PI / steps,
) {
  const half = depth / 2;
  const profile: Profile = [
    [inner, -half],
    [outer, -half],
    [outer, half],
    [inner, half],
    [inner, -half],
  ];

  lathe(mesh, profile, steps, turn, start);
}

export function tube(
  mesh: Mesh,
  radius: number,
  width: number,
  steps: number,
  span = turn,
  start = 0,
) {
  const profile: Profile = Array.from({ length: 13 }, (_, index) => {
    const angle = Math.PI + (index * turn) / 12;

    return [radius + width * Math.cos(angle), width * Math.sin(angle)];
  });

  lathe(mesh, profile, steps, span, start);
}

export function drum(ends: number, radius: number): Profile {
  return [
    [0, -ends],
    [radius, -ends],
    [radius, ends],
    [0, ends],
  ];
}
