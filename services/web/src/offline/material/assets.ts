import type { AssetDto } from "@atlas/core";
import { imagePath } from "../../data/offline/storage";

export function localAssets(id: string, assets: AssetDto[]) {
  return assets.map((asset) => ({ ...asset, url: imagePath(id, asset.id) }));
}
