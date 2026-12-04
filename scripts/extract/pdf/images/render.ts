import { createHash } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { isMainThread } from "node:worker_threads";
import type { Document, Page } from "mupdf";
import type { Box } from "../../model";
import { webp } from "./encode";
import { raster } from "./raster";

export { raster } from "./raster";

export interface Region {
  page: number;
  box: Box;
}

export interface Picture {
  filename: string;
  sha256: string;
  bytes: number;
  width: number;
  height: number;
}

export async function render(doc: Document, regions: Region[], directory: string) {
  await mkdir(directory, { recursive: true });
  const records: Picture[] = [];

  let pending: Promise<Picture> | undefined;
  let current: Page | undefined;
  let number = 0;

  try {
    for (const region of regions) {
      if (!current || number !== region.page) {
        current?.destroy();
        current = undefined;
        current = doc.loadPage(region.page - 1);
        number = region.page;
      }

      const pixels = raster(current, region.box);

      if (pending) {
        records.push(await pending);
        pending = undefined;
      }

      const writing = save(pixels, directory);

      if (isMainThread) {
        pending = writing;
      } else {
        records.push(await writing);
      }
    }
  } finally {
    current?.destroy();

    if (pending) {
      records.push(await pending);
    }
  }

  return records;
}

async function save(
  { data: raw, width, height }: ReturnType<typeof raster>,
  directory: string,
) {
  const data = await webp(raw, width, height);
  const sha256 = createHash("sha256").update(data).digest("hex");
  const filename = `${sha256.slice(0, 24)}.webp`;
  await Bun.write(join(directory, filename), data);

  return { filename, sha256, bytes: data.byteLength, width, height };
}
