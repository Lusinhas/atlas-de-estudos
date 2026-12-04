import type { Asset } from "../runtime";
import type { Media } from "./catalog";

export class MediaSources {
  private readonly files = new Map<string, { asset: Asset; path: string }>();

  constructor(...sources: Media[]) {
    for (const source of sources) {
      for (const asset of source.assets) {
        const existing = this.files.get(asset.key);

        if (
          existing &&
          (existing.asset.bytes !== asset.bytes || existing.asset.mime !== asset.mime)
        ) {
          throw new Error(`Chave de mídia com conteúdo incompatível: ${asset.key}`);
        }

        this.files.set(asset.key, { asset, path: source.root });
      }
    }
  }

  get assets() {
    return [...this.files.values()].map((entry) => entry.asset);
  }

  root(asset: Asset) {
    const location = this.files.get(asset.key);

    if (!location) {
      throw new Error(`Origem da mídia ausente: ${asset.key}`);
    }

    return location.path;
  }
}
