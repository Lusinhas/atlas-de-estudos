import { stride } from "~/ui/scene/geometry";
import type { Profile } from "~/ui/scene/solids";

export type Corner = { point: number[]; normal: number[] };

export const spike: Profile = [
  [0, -1],
  [1, -1],
  [0, 1],
];

export function corners(surface: Float32Array): Corner[] {
  return Array.from({ length: surface.length / stride }, (_, index) => ({
    point: Array.from(surface.subarray(index * stride, index * stride + 3)),
    normal: Array.from(surface.subarray(index * stride + 3, index * stride + 6)),
  }));
}

export function outward({ point, normal }: Corner) {
  return point[0] * normal[0] + point[1] * normal[1] + point[2] * normal[2];
}
