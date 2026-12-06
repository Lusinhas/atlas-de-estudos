import { join } from "node:path";
import type { AssetCache } from "../cache";
import type { Asset } from "../catalog";
import { webp } from "./image";

export { favicon } from "./brand";
export { copyMath } from "./math";
export { copySwagger } from "./swagger";

export async function emit(asset: Asset, bytes: Uint8Array, cache: AssetCache) {
  const contents = asset.variant
    ? await cache.variant(asset.hash, asset.variant, () =>
        webp(bytes, asset.path.startsWith("art/tracks/")),
      )
    : bytes;

  await Bun.write(join("dist", asset.path), contents);
}
