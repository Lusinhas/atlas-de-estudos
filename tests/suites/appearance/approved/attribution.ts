import { readFile } from "node:fs/promises";
import { PNG } from "pngjs";
import type { comparePageRaster } from "~/appearance/raster";

import type { Box } from "~/appearance/raster/measure";

type Raster = Awaited<ReturnType<typeof comparePageRaster>>["raster"];
type Band = Raster["maps"][number];

export async function measureApprovedEffects(
  raw: Raster,
  normalized: Raster,
  top: number,
  stamp?: Box,
  shortcut?: Box,
  creditsTop?: number,
) {
  const bands = new Map(normalized.maps.map((band) => [key(band), band]));
  let explained = 0;
  let transient = 0;
  let credited = 0;
  let straightened = 0;
  let compact = 0;

  for (const band of raw.maps) {
    const other = bands.get(key(band));
    const [before, after] = await Promise.all([
      decode(band),
      other ? decode(other) : undefined,
    ]);

    for (let y = 0; y < before.height; y++) {
      for (let x = 0; x < before.width; x++) {
        if (!different(before, x, y) || (after && different(after, x, y))) {
          continue;
        }

        const pageX = band.tile.x + x;
        const pageY = band.tile.y + y;
        if (pageY >= top) {
          explained++;
        } else if (inside(stamp, pageX, pageY)) {
          straightened++;
        } else if (inside(shortcut, pageX, pageY)) {
          compact++;
        } else if (creditsTop !== undefined && pageY >= creditsTop) {
          credited++;
        } else {
          transient++;
        }
      }
    }
  }

  return { explained, straightened, compact, credited, transient };
}

function inside(box: Box | undefined, x: number, y: number) {
  return (
    box && x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height
  );
}

function key({ tile }: Band) {
  return `${tile.y}/${tile.x}`;
}

async function decode(band: Band) {
  const image = PNG.sync.read(await readFile(band.path));
  if (image.width !== band.tile.width || image.height !== band.tile.height) {
    throw new Error("O mapa de diferenças não corresponde à faixa capturada.");
  }

  return image;
}

function different(image: PNG, x: number, y: number) {
  return (
    x < image.width &&
    y < image.height &&
    image.data[(y * image.width + x) * 4 + 3] !== 0
  );
}
