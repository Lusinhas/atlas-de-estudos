import { rm } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { PNG } from "pngjs";
import { type Box, measureRaster, type Size, type Surface } from "./measure";

export const tile = { width: 2048, height: 512 };
const blank = { width: 0, height: 0, data: new Uint8Array() };
export type Animations = "allow" | "disabled";

export function dimensions(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return { width: root.scrollWidth, height: root.scrollHeight };
  });
}

export async function extent(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const images = Array.from(document.images).filter(
      (image) =>
        (image.currentSrc || image.src || image.srcset) &&
        image.getClientRects().length,
    );
    const lazy = images.filter((image) => image.loading === "lazy" && !image.complete);
    for (const image of lazy) {
      image.loading = "eager";
    }

    const unresolved = new Set(images);
    let timer = 0;
    try {
      await Promise.race([
        Promise.allSettled(
          images.map(async (image) => {
            await image.decode();
            unresolved.delete(image);
          }),
        ),
        new Promise<void>((resolve) => {
          timer = window.setTimeout(resolve, 2_000);
        }),
      ]);
    } finally {
      window.clearTimeout(timer);
      for (const image of lazy) {
        image.loading = "lazy";
      }
    }

    const root = document.documentElement;
    const pending = unresolved.size;
    return { width: root.scrollWidth, height: root.scrollHeight, pending };
  });
}

export function tileReader(page: Page, size: Size, animations: Animations) {
  let band: Surface | undefined;
  let top = 0;

  return async (x: number, y: number): Promise<Surface> => {
    if (x >= size.width || y >= size.height) {
      return blank;
    }

    const width = Math.min(tile.width, size.width - x);
    const height = Math.min(tile.height, size.height - y);
    if (size.width > tile.width) {
      return screenshot(page, { x, y, width, height }, animations);
    }

    if (!band || y < top || y + height > top + band.height) {
      top = y;
      const bandHeight = Math.min(4 * tile.height, size.height - top);
      band = await screenshot(page, { x, y, width, height: bandHeight }, animations);
    }

    const start = (y - top) * width * 4;
    return {
      width,
      height,
      data: band.data.subarray(start, start + width * height * 4),
    };
  };
}

async function screenshot(page: Page, box: Box, animations: Animations) {
  const bytes = await page.screenshot({
    fullPage: true,
    clip: box,
    scale: "css",
    animations,
    caret: "hide",
    timeout: 12_000,
  });
  const image = PNG.sync.read(bytes);
  if (image.width !== box.width || image.height !== box.height) {
    throw new Error(`faixa recortada em (${box.x}, ${box.y})`);
  }

  return image;
}

export async function saveRaster(left: Surface, right: Surface, path: string) {
  const { raster, map } = measureRaster(left, right);
  if (!map) {
    await rm(path, { force: true });
    return { ...raster, map: null };
  }

  const encoded = PNG.sync.write(map, {
    filterType: 2,
    deflateStrategy: 0,
    deflateLevel: 3,
  });
  await Bun.write(path, encoded);
  return { ...raster, map: path };
}
