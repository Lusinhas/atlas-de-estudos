export { ditherArt } from "./dither";

import { resizeColumns } from "./lanczos";

export function resizeArt(
  pixels: Uint8Array,
  width: number,
  height: number,
  targetWidth: number,
  targetHeight: number,
) {
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const alpha = pixels[offset + 3];

    for (let channel = offset; channel < offset + 3; channel++) {
      pixels[channel] = Math.round((pixels[channel] * alpha) / 255);
    }
  }

  const columns = resizeColumns(pixels, width, height, targetWidth);
  const output = resizeColumns(columns, height, targetWidth, targetHeight);

  for (let offset = 0; offset < output.length; offset += 4) {
    const alpha = output[offset + 3];

    if (alpha && alpha < 255) {
      for (let channel = offset; channel < offset + 3; channel++) {
        output[channel] = Math.min(255, Math.floor((output[channel] * 255) / alpha));
      }
    }
  }

  return output;
}
