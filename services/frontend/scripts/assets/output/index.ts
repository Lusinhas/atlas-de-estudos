import { join } from "node:path";
import type { AssetCache } from "../cache";
import type { Asset } from "../catalog";
import { pixelArt } from "./image";

export { brandIcons, favicon } from "./brand";
export { copyMath } from "./math";
export { copySwagger } from "./swagger";

export async function emit(asset: Asset, bytes: Uint8Array, cache: AssetCache) {
  const contents = asset.path.startsWith("art/")
    ? await art(asset, bytes, cache)
    : bytes;

  await Bun.write(join("dist", asset.path), contents);
}

async function art(asset: Asset, bytes: Uint8Array, cache: AssetCache) {
  const track = asset.path.startsWith("art/tracks/");
  const format = asset.path.endsWith(".png") ? "png" : "webp";
  const encode = () => pixelArt(bytes, track, format);

  return asset.variant ? cache.variant(asset.hash, asset.variant, encode) : encode();
}
