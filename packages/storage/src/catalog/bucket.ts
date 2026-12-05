import { requireCatalogKey } from "../keys";
import { mediaChecksum, mediaDigest, verifyObject } from "./digest";
import { inventory, inventoryKeys } from "./listing";
import type { MediaAsset, MediaBinding, ObjectBody } from "./types";

const createOnly = { etagDoesNotMatch: "*" };

export class NativeBucket {
  constructor(
    readonly name: string,
    private readonly binding: MediaBinding,
    private readonly copyMode: "stream" | "buffer" = "stream",
  ) {}

  async inventory(
    rows: readonly Pick<MediaAsset, "key" | "location">[],
    legacy = false,
  ) {
    if (legacy) {
      return inventory(this.binding, rows, `${this.name}/`);
    }

    const locations = new Map(
      rows.map((row) => [objectLocation(row.key, row.location), row.key]),
    );
    const canonical = [...locations.keys()].filter((key) => !key.startsWith("@atlas/"));
    const generations = [...locations.keys()].filter((key) =>
      key.startsWith("@atlas/"),
    );
    const groups = await Promise.all([
      inventoryKeys(this.binding, canonical),
      inventoryKeys(this.binding, generations),
    ]);

    return new Map(
      groups.flatMap((group) =>
        [...group].map(([location, size]) => [
          locations.get(location) ?? location,
          size,
        ]),
      ),
    );
  }

  async size(key: string, location?: string) {
    return (await this.binding.head(objectLocation(key, location)))?.size ?? null;
  }

  verify(key: string, expected: number, location?: string) {
    return verifyObject(
      this.binding,
      objectLocation(key, location),
      expected,
      mediaDigest(key),
    );
  }

  async put(asset: MediaAsset, body: Uint8Array) {
    const location = objectLocation(asset.key, asset.location);

    if (asset.bytes !== body.byteLength) {
      throw new Error("O tamanho do arquivo diverge do catálogo.");
    }

    const digest = mediaDigest(asset.key);
    const sha256 = digest ? await mediaChecksum(body, digest) : undefined;

    if (digest && !sha256) {
      throw new Error("A assinatura do arquivo diverge da chave da mídia.");
    }

    const saved = await this.binding.put(location, body, {
      httpMetadata: {
        contentType: asset.mime,
        cacheControl: "public, max-age=31536000, immutable",
      },
      customMetadata: { source: asset.sourcePath },
      ...(sha256 && { sha256, onlyIf: createOnly }),
    });

    if (!saved && digest) {
      const existing = await this.verify(asset.key, asset.bytes, location);

      if (existing === "valid") {
        return;
      }

      if (existing === "corrupt") {
        throw new Error("Já existe um objeto divergente na localização da mídia.");
      }
    }

    if (saved?.size !== asset.bytes) {
      throw new Error("O R2 não confirmou o tamanho do arquivo.");
    }
  }

  async copy(key: string, expected: number, location?: string) {
    const target = objectLocation(key, location);
    const source = await this.binding.get(`${this.name}/${key}`);

    if (!source) {
      return false;
    }

    if (source.size !== expected) {
      await source.body.cancel();

      return false;
    }

    const copy = await this.copyBody(key, source);

    if (!copy) {
      return false;
    }

    const saved = await this.binding.put(target, copy.body, {
      httpMetadata: source.httpMetadata,
      customMetadata: source.customMetadata,
      storageClass: source.storageClass,
      ...(copy.sha256 && { sha256: copy.sha256, onlyIf: createOnly }),
    });

    if (!saved && copy.sha256) {
      return (await this.verify(key, expected, target)) === "valid";
    }

    return saved?.size === expected;
  }

  private async copyBody(key: string, source: ObjectBody) {
    const digest = mediaDigest(key);

    if (!digest && this.copyMode === "stream") {
      return { body: source.body };
    }

    const body = await source.arrayBuffer();

    if (body.byteLength !== source.size) {
      return;
    }

    const sha256 = digest ? await mediaChecksum(body, digest) : undefined;

    if (!digest || sha256) {
      return { body, sha256 };
    }
  }
}

function objectLocation(key: string, location?: string) {
  requireCatalogKey(key);

  if (!location || location === key) {
    return key;
  }

  if (!/^@atlas\/(?:upload\/)?[0-9a-f-]{36}$/u.test(location)) {
    throw new Error("Localização física da mídia inválida.");
  }

  return location;
}
