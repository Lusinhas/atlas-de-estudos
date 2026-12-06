import { mkdir } from "node:fs/promises";
import type { Page } from "@playwright/test";
import type { Box } from "./measure";
import { addTile, emptyRaster, rasterIssue } from "./report";
import {
  type Animations,
  dimensions,
  extent,
  saveRaster,
  tile,
  tileReader,
} from "./tile";

export async function comparePageRaster(
  reference: Page,
  candidate: Page,
  folder: string,
  animations: Animations = "disabled",
  readCandidate = tileReader,
) {
  const issues: string[] = [];
  const raster = emptyRaster();
  const maps: { tile: Box; path: string }[] = [];
  try {
    await mkdir(folder, { recursive: true });
    const sizes = await Promise.all([extent(reference), extent(candidate)]);
    const [a, b] = sizes;
    const width = Math.max(a.width, b.width);
    const height = Math.max(a.height, b.height);
    const referenceTile = tileReader(reference, a, animations);
    const candidateTile = readCandidate(candidate, b, animations);

    for (let y = 0; y < height; y += tile.height) {
      for (let x = 0; x < width; x += tile.width) {
        const [left, right] = await Promise.all([
          referenceTile(x, y),
          candidateTile(x, y),
        ]);
        const comparison = await saveRaster(left, right, `${folder}/${y}-${x}.png`);
        addTile(raster, comparison, x, y);
        if (comparison.map) {
          maps.push({
            path: comparison.map,
            tile: {
              x,
              y,
              width: Math.min(tile.width, width - x),
              height: Math.min(tile.height, height - y),
            },
          });
        }
      }
    }

    const issue = rasterIssue(raster, "página inteira");
    if (issue) {
      issues.push(issue);
    }

    if (a.pending || b.pending) {
      issues.push(
        `imagens ainda indisponíveis na captura: ${a.pending} / ${b.pending}`,
      );
    }

    const final = await Promise.all([dimensions(reference), dimensions(candidate)]);
    const stable = final.every(
      (size, side) =>
        size.width === sizes[side].width && size.height === sizes[side].height,
    );
    if (!stable) {
      issues.push("as dimensões do documento mudaram durante a captura");
    }

    return {
      issues,
      raster: { ...raster, sizes, maps, complete: stable && !a.pending && !b.pending },
    };
  } catch (error) {
    issues.push(
      `captura da página inteira incompleta: ${String(error).split("\n")[0]}`,
    );
    return { issues, raster: { ...raster, maps, complete: false } };
  }
}
