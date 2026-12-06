import sharp from "sharp";
import { resizeArt } from "../raster";

const transparent = "#00000000";

export async function webp(bytes: Uint8Array, track: boolean) {
  const input = sharp(bytes);

  if (!track) {
    input.trim({ background: transparent, threshold: 0, lineArt: true });
  }

  const { data, info } = await input
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const side = Math.max(info.width, info.height);
  const width = track ? 320 : Math.ceil((480 * info.width) / side - 0.5);
  const height = track ? 320 : Math.round((480 * info.height) / side);
  const pixels = resizeArt(data, info.width, info.height, width, height);
  const image = sharp(pixels, { raw: { width, height, channels: 4 } });

  if (!track) {
    const left = Math.floor((512 - width) / 2);
    const top = Math.floor((512 - height) / 2);
    image.extend({
      top,
      left,
      right: 512 - width - left,
      bottom: 512 - height - top,
      background: transparent,
    });
  }

  return image.webp({ lossless: true }).toBuffer();
}
