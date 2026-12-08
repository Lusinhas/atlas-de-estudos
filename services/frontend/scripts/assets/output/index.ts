import { join } from "node:path";
import type { Asset } from "../catalog";

export { brandIcons, favicon } from "./brand";
export { copyMath } from "./math";
export { copySwagger } from "./swagger";

export async function emit(asset: Asset, bytes: Uint8Array) {
  await Bun.write(join("dist", asset.path), bytes);
}
