import type { PNG } from "pngjs";
import type { Box, Surface } from "~/appearance/raster/measure";

export type Difference = {
  count: number;
  peak: number;
  bounds: Box | null;
};

export function difference(
  baseline: [Surface, Surface],
  frame: [Surface, Surface],
  map: PNG,
  ordinal: number,
): Difference {
  const [beforeA, beforeB] = baseline;
  const [a, b] = frame;
  const { width, height } = map;
  if ([...baseline, ...frame].some((s) => s.width !== width || s.height !== height)) {
    throw new Error("A área visível mudou de tamanho entre os quadros.");
  }

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let count = 0;
  let peak = 0;
  for (let p = 0; p < a.data.length; p += 4) {
    let delta = 0;
    for (let c = p; c < p + 4; c++) {
      const left = a.data[c] - beforeA.data[c];
      const right = b.data[c] - beforeB.data[c];
      delta = Math.max(delta, Math.abs(left - right));
    }

    if (!delta) {
      continue;
    }

    const x = (p / 4) % width;
    const y = Math.floor(p / 4 / width);
    count++;
    peak = Math.max(peak, delta);
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + 1);
    maxY = Math.max(maxY, y + 1);
    map.data[p] ||= ordinal;
    map.data[p + 1] = ordinal;
    map.data[p + 2] = Math.max(map.data[p + 2], Math.min(255, delta));
    map.data[p + 3] = 255;
  }

  const bounds = count
    ? { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
    : null;
  return { count, peak, bounds };
}
