import { AssetCache } from "./cache";
import { type Asset, catalog } from "./catalog";
import { credits } from "./catalog/credits";
import { copyMath, copySwagger, emit, favicon } from "./output";
import { incisa } from "./typeface";

export async function assets() {
  const files = await catalog();
  const cache = new AssetCache();
  await cache.prepare();

  for (let start = 0; start < files.length; start += 6) {
    const batch = files.slice(start, start + 6);
    await Promise.all(batch.map((file) => materialize(file, cache)));
  }

  await Bun.write("dist/art/credits.txt", credits(files));
  await Bun.write("dist/favicon.svg", favicon());
  await Promise.all([copyMath(), copySwagger()]);
}

async function materialize(file: Asset, cache: AssetCache) {
  const bytes = await cache.read(file);
  const content =
    file.path === "fonts/incisa/latin.woff2" ? await incisa(bytes) : bytes;
  await emit(file.path, content);
}
