import { mkdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { download } from "./download";

interface Source {
  url: string;
  hash: string;
}

export class AssetCache {
  constructor(
    private readonly root = process.env.ATLAS_ASSET_CACHE || ".atlas/assets",
  ) {}

  async prepare() {
    await mkdir(this.root, { recursive: true });
  }

  async read({ url, hash }: Source) {
    const path = join(this.root, hash);
    const file = Bun.file(path);

    if (await file.exists()) {
      const bytes = await file.bytes();

      if (digest(bytes) === hash) {
        return bytes;
      }
    }

    if (process.env.ATLAS_ASSET_OFFLINE === "1") {
      throw new Error(`O cache precisa de uma cópia verificada de ${url}.`);
    }

    const bytes = await download(url);

    if (digest(bytes) !== hash) {
      throw new Error(`Os bytes de ${url} diferem do SHA-256 registrado.`);
    }

    const temporary = `${path}.${crypto.randomUUID()}.tmp`;

    try {
      await Bun.write(temporary, bytes);
      await rename(temporary, path);
    } finally {
      await rm(temporary, { force: true });
    }

    return bytes;
  }
}

function digest(bytes: Uint8Array) {
  return new Bun.CryptoHasher("sha256").update(bytes).digest("hex");
}
