import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

export async function comparePixels(a: PNG, b: PNG, path: string, subpixel: boolean) {
  const { width, height } = a;
  const mask = new PNG({ width, height });
  let different = pixelmatch(a.data, b.data, mask.data, width, height, {
    threshold: subpixel ? 0.22 : 0.06,
    includeAA: false,
    diffMask: true,
  });
  different += flatChanges(a, b, mask);

  if (different) {
    await Bun.write(path, PNG.sync.write(mask));
  }

  const total = width * height;
  return { total, different, ratio: different / total };
}

function flatChanges(a: PNG, b: PNG, mask: PNG) {
  const before = new Uint32Array(a.data.buffer, a.data.byteOffset, a.width * a.height);
  const after = new Uint32Array(b.data.buffer, b.data.byteOffset, b.width * b.height);
  const neighbors = [-1, 1, -a.width, a.width];
  let changed = 0;

  for (let i = a.width; i < before.length - a.width; i++) {
    const offset = 4 * i;

    if (before[i] === after[i] || mask.data[offset + 3]) {
      continue;
    }

    const flat = neighbors.every(
      (n) => before[i] === before[i + n] && after[i] === after[i + n],
    );
    const delta = Math.max(
      Math.abs(a.data[offset] - b.data[offset]),
      Math.abs(a.data[offset + 1] - b.data[offset + 1]),
      Math.abs(a.data[offset + 2] - b.data[offset + 2]),
    );

    if (flat && delta > 16) {
      mask.data.set([255, 0, 0, 255], offset);
      changed++;
    }
  }

  return changed;
}

export function painted({ data }: PNG) {
  for (let pixel = 4; pixel < data.length; pixel += 4) {
    for (let channel = 0; channel < 3; channel++) {
      if (Math.abs(data[pixel + channel] - data[channel]) > 16) {
        return true;
      }
    }
  }

  return false;
}
