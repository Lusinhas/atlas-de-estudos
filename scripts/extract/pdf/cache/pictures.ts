import { mkdir } from "node:fs/promises";
import type { Picture, Region } from "../images";
import type { CropCache } from "./records";

type Draw = (items: Region[], directory: string) => Promise<Picture[]>;

export async function cropPictures(
  cache: CropCache,
  regions: Region[],
  directory: string,
  draw: Draw,
) {
  if (!regions.length) {
    return { pictures: [], reused: 0 };
  }

  await mkdir(directory, { recursive: true });
  const names = regions.map(({ page, box }) => JSON.stringify([page, box]));
  const saved = await cache.restore(new Set(names), directory);
  const reused = names.filter((name) => saved.has(name)).length;
  const missing = new Map<string, Region>();

  for (const [i, region] of regions.entries()) {
    const name = names[i];

    if (name && !saved.has(name)) {
      missing.set(name, region);
    }
  }

  if (missing.size) {
    const images = await draw([...missing.values()], directory);
    const keys = [...missing.keys()];

    for (const [i, image] of images.entries()) {
      const name = keys[i];

      if (name) {
        saved.set(name, image);
      }
    }
  }

  const result = names.map((name) => {
    const picture = saved.get(name);

    if (!picture) {
      throw new Error("O PDF não produziu a imagem esperada para o recorte.");
    }

    return picture;
  });
  await cache.store(saved, directory);

  return { pictures: result, reused };
}
