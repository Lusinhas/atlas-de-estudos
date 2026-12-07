const palette = [
  "#1c2648",
  "#2f52d9",
  "#6f93ff",
  "#c9d6ff",
  "#f4f7ff",
  "#ffb547",
  "#ec6a80",
  "#4fcfa8",
].map((hex) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)),
);

const outline = [12, 15, 22];
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const spread = 44;
const opaque = 110;

export function ditherArt(pixels: Uint8Array, width: number, height: number) {
  const output = new Uint8Array(pixels.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;

      if (pixels[offset + 3] >= opaque) {
        const bias = (bayer[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * spread;
        const color = nearest(pixels, offset, bias);
        output.set([...color, 255], offset);
      }
    }
  }

  return outlined(output, width, height);
}

function nearest(pixels: Uint8Array, offset: number, bias: number) {
  let best = palette[0];
  let distance = Number.POSITIVE_INFINITY;

  for (const color of palette) {
    const red = pixels[offset] + bias - color[0];
    const green = pixels[offset + 1] + bias - color[1];
    const blue = pixels[offset + 2] + bias - color[2];
    const current = 0.3 * red ** 2 + 0.59 * green ** 2 + 0.11 * blue ** 2;

    if (current < distance) {
      distance = current;
      best = color;
    }
  }

  return best;
}

function outlined(pixels: Uint8Array, width: number, height: number) {
  const output = pixels.slice();
  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && pixels[(y * width + x) * 4 + 3] > 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const edge =
        filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1);

      if (!filled(x, y) && edge) {
        output.set([...outline, 255], (y * width + x) * 4);
      }
    }
  }

  return output;
}
