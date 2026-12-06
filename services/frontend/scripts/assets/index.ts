import { AssetCache } from "./cache";
import { type Asset, catalog } from "./catalog";
import { credits } from "./catalog/credits";
import { copyMath, copySwagger, emit, favicon } from "./output";
import { pixel } from "./pixel";
import { incisa } from "./typeface";

export async function assets(scope: "all" | "art" | "without-art" = "all") {
  const catalogFiles = await catalog();
  const files =
    scope === "all"
      ? catalogFiles
      : catalogFiles.filter((file) => art(file) === (scope === "art"));
  const cache = new AssetCache();
  const fontDirectory = scope !== "art" && process.env.ATLAS_FONT_CACHE;
  const fonts = fontDirectory ? new AssetCache(fontDirectory) : cache;

  if (scope !== "without-art" || fonts === cache) {
    await cache.prepare();
  }

  if (fonts !== cache) {
    await fonts.prepare();
  }

  for (let start = 0; start < files.length; start += 6) {
    const batch = files.slice(start, start + 6);
    await Promise.all(
      batch.map((file) => materialize(file, art(file) ? cache : fonts)),
    );
  }

  await Bun.write("dist/art/credits.txt", credits(catalogFiles));

  if (scope === "art") {
    return;
  }

  await Bun.write("dist/favicon.svg", favicon());
  await Promise.all([copyMath(), copySwagger(), copyModels()]);
}

async function copyModels() {
  const kinds = ["books", "notebook", "practice", "shelf"];

  await Promise.all(
    kinds.map((kind) =>
      Bun.write(`dist/art/models/${kind}.webp`, Bun.file(`assets/models/${kind}.webp`)),
    ),
  );
}

async function materialize(file: Asset, cache: AssetCache) {
  const bytes = await cache.read(file);
  if (file.path !== "fonts/incisa/latin.woff2") {
    await emit(file, bytes, cache);
    return;
  }

  const content = await incisa(bytes);
  await emit(file, content, cache);
  await Bun.write("dist/fonts/incisa/pixel.woff2", await pixel(content));
}

function art(file: Asset) {
  return file.path.startsWith("art/");
}
