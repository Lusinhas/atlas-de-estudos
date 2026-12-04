import sharp from "sharp";

sharp.concurrency(1);

export function webp(data: Uint8Array, width?: number, height?: number) {
  const raw = width && height ? { width, height, channels: 3 as const } : undefined;

  return sharp(data, { raw }).webp({ lossless: true, effort: 1 }).toBuffer();
}

export function png(data: Uint8Array, width: number, height: number) {
  return sharp(data, { raw: { width, height, channels: 3 } })
    .png()
    .toBuffer();
}
