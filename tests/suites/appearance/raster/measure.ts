import { PNG } from "pngjs";
import { colors, emptyRaster } from "./report";

export type Size = { width: number; height: number };
export type Box = Size & { x: number; y: number };
export type Surface = Size & { data: Uint8Array };
const channels = [0, 1, 2, 3] as const;

export function measureRaster(left: Surface, right: Surface) {
  const width = Math.max(left.width, right.width);
  const height = Math.max(left.height, right.height);
  const leftBytes = rgbaBytes(left);
  const rightBytes = rgbaBytes(right);
  const sameWidth = left.width === right.width;
  const rowsInBoth = Math.min(left.height, right.height);
  const raster = emptyRaster();
  raster.total =
    left.width * left.height +
    right.width * right.height -
    Math.min(left.width, right.width) * rowsInBoth;
  if (sameWidth && left.height === right.height && leftBytes.equals(rightBytes)) {
    return { raster, map: null };
  }

  const leftView = rgbaView(leftBytes);
  const rightView = rgbaView(rightBytes);
  let map: PNG | null = null;
  let firstX = width;
  let firstY = height;
  let endX = 0;
  let endY = 0;

  const rowSize = left.width * 4;
  for (let y = 0; y < height; y++) {
    const rowStart = y * rowSize;
    const rowEnd = rowStart + rowSize;
    if (
      sameWidth &&
      y < rowsInBoth &&
      leftBytes.compare(rightBytes, rowStart, rowEnd, rowStart, rowEnd) === 0
    ) {
      continue;
    }

    for (let x = 0; x < width; x++) {
      const hasLeft = x < left.width && y < left.height;
      const hasRight = x < right.width && y < right.height;

      if (!hasLeft && !hasRight) {
        continue;
      }

      let delta = 0;
      if (hasLeft && hasRight) {
        const a = (y * left.width + x) * 4;
        const b = (y * right.width + x) * 4;
        if (leftView.getUint32(a) === rightView.getUint32(b)) {
          continue;
        }

        for (const channel of channels) {
          const difference = Math.abs(left.data[a + channel] - right.data[b + channel]);
          raster.channels[channel] += Number(difference > 0);
          delta = Math.max(delta, difference);
        }

        raster.severity[delta <= 8 ? 0 : delta <= 24 ? 1 : 2]++;
        raster.largestDelta = Math.max(raster.largestDelta, delta);
      } else {
        raster.outside++;
      }

      raster.different++;
      firstX = Math.min(firstX, x);
      firstY = Math.min(firstY, y);
      endX = Math.max(endX, x + 1);
      endY = Math.max(endY, y + 1);
      const color =
        !hasLeft || !hasRight
          ? colors.outside
          : delta <= 8
            ? colors.small
            : delta <= 24
              ? colors.medium
              : colors.large;
      map ??= new PNG({ width, height });
      map.data.set(color, (y * width + x) * 4);
    }
  }

  if (raster.different > 0) {
    raster.bounds = {
      x: firstX,
      y: firstY,
      width: endX - firstX,
      height: endY - firstY,
    };
  }

  return { raster, map };
}

function rgbaBytes({ data }: Surface) {
  return Buffer.from(data.buffer, data.byteOffset, data.byteLength);
}

function rgbaView(data: Buffer) {
  return new DataView(data.buffer, data.byteOffset, data.byteLength);
}
