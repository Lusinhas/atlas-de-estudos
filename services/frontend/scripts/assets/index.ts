import { AssetCache } from "./cache";
import { catalog } from "./catalog";
import { credits } from "./catalog/credits";
import { copyMath, emit, favicon } from "./output";

export async function assets() {
  const files = await catalog();
  const cache = new AssetCache();
  await cache.prepare();

  for (let start = 0; start < files.length; start += 6) {
    const batch = files.slice(start, start + 6);
    await Promise.all(
      batch.map(async (file) => emit(file.path, await cache.read(file))),
    );
  }

  await Bun.write("dist/art/credits.txt", credits(files));
  await Bun.write("dist/favicon.svg", favicon());
  await copyMath();
}
