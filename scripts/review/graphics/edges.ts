import type { Graphic } from "../archive";
import type { Geometry } from "./cache";

export function edges(graphic: Graphic, geometry: Geometry) {
  const [x, y, right, bottom] = graphic.box;
  const cut: string[] = [];
  const nearby: string[] = [];

  for (const {
    box: [l, t, r, b],
    text,
  } of geometry.lines) {
    const width = Math.min(right, r) - Math.max(x, l);
    const height = Math.min(bottom, b) - Math.max(y, t);
    const area = (r - l) * (b - t);

    if (width > 0 && height > 0 && area > 0) {
      const fraction = (width * height) / area;

      if (fraction > 0.04 && fraction < 0.96) {
        cut.push(text);
      }
    } else if (text.length <= 70) {
      const gap = Math.max(x - r, l - right, y - b, t - bottom);

      if (gap >= 0 && gap <= 8 && (width > 0 || height > 0)) {
        nearby.push(text);
      }
    }
  }

  return { cut, nearby };
}
