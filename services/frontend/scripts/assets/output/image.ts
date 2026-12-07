import sharp from "sharp";
import { ditherArt, resizeArt } from "../raster";

const transparent = "#00000000";

type Size = { width: number; height: number };

export async function pixelArt(
  bytes: Uint8Array,
  track: boolean,
  format: "webp" | "png",
) {
  const { data, info } = await pixels(bytes, track);
  const canvas = track ? 96 : 128;
  const size = fit(info, canvas, track);
  const resized = resizeArt(data, info.width, info.height, size.width, size.height);
  const art = ditherArt(place(resized, size, canvas), canvas, canvas);

  return sharp(art, { raw: { width: canvas, height: canvas, channels: 4 } })
    .toFormat(format, format === "png" ? { palette: true } : { lossless: true })
    .toBuffer();
}

function pixels(bytes: Uint8Array, track: boolean) {
  const input = sharp(bytes);

  if (!track) {
    input.trim({ background: transparent, threshold: 0, lineArt: true });
  }

  return input.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

function fit(source: Size, canvas: number, track: boolean): Size {
  const inner = canvas - 8;

  if (track) {
    return { width: inner, height: inner };
  }

  const side = Math.max(source.width, source.height);

  return {
    width: Math.max(1, Math.round((inner * source.width) / side)),
    height: Math.max(1, Math.round((inner * source.height) / side)),
  };
}

function place(pixels: Uint8Array, size: Size, canvas: number) {
  const output = new Uint8Array(canvas * canvas * 4);
  const left = Math.floor((canvas - size.width) / 2);
  const top = Math.floor((canvas - size.height) / 2);
  const stride = size.width * 4;

  for (let row = 0; row < size.height; row++) {
    const line = pixels.subarray(row * stride, (row + 1) * stride);
    output.set(line, ((top + row) * canvas + left) * 4);
  }

  return output;
}
