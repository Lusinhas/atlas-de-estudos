import sharp from "sharp";
import { ditherArt, resizeArt } from "../raster";

const transparent = "#00000000";

export async function pixelArt(
  bytes: Uint8Array,
  track: boolean,
  format: "webp" | "png",
) {
  const input = sharp(bytes);

  if (!track) {
    input.trim({ background: transparent, threshold: 0, lineArt: true });
  }

  const { data, info } = await input
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const canvas = track ? 96 : 128;
  const inner = canvas - 8;
  const side = Math.max(info.width, info.height);
  const width = track ? inner : Math.max(1, Math.round((inner * info.width) / side));
  const height = track ? inner : Math.max(1, Math.round((inner * info.height) / side));
  const resized = resizeArt(data, info.width, info.height, width, height);
  const left = Math.floor((canvas - width) / 2);
  const top = Math.floor((canvas - height) / 2);

  return sharp(ditherArt(resized, width, height), {
    raw: { width, height, channels: 4 },
  })
    .extend({
      top,
      left,
      right: canvas - width - left,
      bottom: canvas - height - top,
      background: transparent,
    })
    .toFormat(format, format === "png" ? { palette: true } : { lossless: true })
    .toBuffer();
}
