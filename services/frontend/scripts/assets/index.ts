import { AssetCache } from "./cache";
import { catalog } from "./catalog";
import { brandIcons, copyMath, copySwagger, emit, favicon } from "./output";

export async function assets() {
  const files = catalog();
  const directory = process.env.ATLAS_FONT_CACHE;
  const cache = directory ? new AssetCache(directory) : new AssetCache();

  await cache.prepare();

  for (let start = 0; start < files.length; start += 6) {
    const batch = files.slice(start, start + 6);
    await Promise.all(batch.map(async (file) => emit(file, await cache.read(file))));
  }

  await Bun.write("dist/favicon.svg", favicon());
  await Promise.all([brandIcons(), copyMath(), copySwagger()]);
}
