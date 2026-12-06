import type { Box } from "./measure";

export type Raster = {
  total: number;
  different: number;
  outside: number;
  channels: [red: number, green: number, blue: number, alpha: number];
  severity: [small: number, medium: number, large: number];
  largestDelta: number;
  bounds: Box | null;
};

export const colors = {
  small: [249, 191, 55, 255],
  medium: [242, 119, 44, 255],
  large: [218, 39, 93, 255],
  outside: [43, 94, 212, 255],
} as const;

export function emptyRaster(): Raster {
  return {
    total: 0,
    different: 0,
    outside: 0,
    channels: [0, 0, 0, 0],
    severity: [0, 0, 0],
    largestDelta: 0,
    bounds: null,
  };
}

export function addTile(total: Raster, tile: Raster, x: number, y: number) {
  total.total += tile.total;
  total.different += tile.different;
  total.outside += tile.outside;
  total.largestDelta = Math.max(total.largestDelta, tile.largestDelta);

  for (const channel of [0, 1, 2, 3] as const) {
    total.channels[channel] += tile.channels[channel];
  }

  for (const band of [0, 1, 2] as const) {
    total.severity[band] += tile.severity[band];
  }

  if (!tile.bounds) {
    return;
  }

  const shifted = { ...tile.bounds, x: tile.bounds.x + x, y: tile.bounds.y + y };
  total.bounds = total.bounds ? union(total.bounds, shifted) : shifted;
}

function union(first: Box, second: Box): Box {
  const x = Math.min(first.x, second.x);
  const y = Math.min(first.y, second.y);
  return {
    x,
    y,
    width: Math.max(first.x + first.width, second.x + second.width) - x,
    height: Math.max(first.y + first.height, second.y + second.height) - y,
  };
}

export function rasterIssue({ different, total }: Raster, name: string) {
  return different
    ? `${name}: ${different} de ${total} pixels RGBA diferem`
    : undefined;
}
