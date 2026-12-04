import { requireCatalogKey } from "../keys";
import { inventory } from "./listing";
import type { MediaAsset, MediaBinding } from "./types";

export class NativeBucket {
  constructor(
    readonly name: string,
    private readonly binding: MediaBinding,
    private readonly copyMode: "stream" | "buffer" = "stream",
  ) {}

  inventory(rows: readonly Pick<MediaAsset, "key">[], legacy = false) {
    return inventory(this.binding, rows, legacy ? `${this.name}/` : "");
  }

  async size(key: string) {
    requireCatalogKey(key);

    return (await this.binding.head(key))?.size ?? null;
  }

  async put(asset: MediaAsset, body: Uint8Array) {
    requireCatalogKey(asset.key);

    if (asset.bytes !== body.byteLength) {
      throw new Error("O tamanho do arquivo diverge do catálogo.");
    }

    const saved = await this.binding.put(asset.key, body, {
      httpMetadata: {
        contentType: asset.mime,
        cacheControl: "public, max-age=31536000, immutable",
      },
      customMetadata: { source: asset.sourcePath },
    });

    if (saved?.size !== asset.bytes) {
      throw new Error("O R2 não confirmou o tamanho do arquivo.");
    }
  }

  async copy(key: string, expected: number) {
    requireCatalogKey(key);
    const source = await this.binding.get(`${this.name}/${key}`);

    if (!source) {
      return false;
    }

    if (source.size !== expected) {
      await source.body.cancel();

      return false;
    }

    const body = this.copyMode === "stream" ? source.body : await source.arrayBuffer();
    const saved = await this.binding.put(key, body, {
      httpMetadata: source.httpMetadata,
      customMetadata: source.customMetadata,
      storageClass: source.storageClass,
    });

    return saved?.size === expected;
  }
}
