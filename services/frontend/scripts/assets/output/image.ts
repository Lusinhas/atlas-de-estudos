import sharp from "sharp";

const transparent = "#00000000";

export async function webp(bytes: Uint8Array, track: boolean) {
  if (track) {
    return sharp(bytes).resize(320, 320).webp({ lossless: true }).toBuffer();
  }

  const cropped = await sharp(bytes)
    .trim({ background: transparent, threshold: 0, lineArt: true })
    .png()
    .toBuffer({ resolveWithObject: true });
  const side = Math.max(cropped.info.width, cropped.info.height);
  const width = Math.ceil((480 * cropped.info.width) / side - 0.5);
  const height = Math.round((480 * cropped.info.height) / side);
  const left = Math.floor((512 - width) / 2);
  const top = Math.floor((512 - height) / 2);

  return sharp(cropped.data)
    .resize(width, height, { fit: "fill" })
    .extend({
      top,
      left,
      right: 512 - width - left,
      bottom: 512 - height - top,
      background: transparent,
    })
    .webp({ lossless: true })
    .toBuffer();
}
