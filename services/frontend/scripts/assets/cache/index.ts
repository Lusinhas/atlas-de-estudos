import { mkdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { download } from "./download";

interface Source {
  url: string;
  hash: string;
  algorithm?: "sha256" | "sha384" | "sha512";
}

export class AssetCache {
  constructor(
    private readonly root = process.env.ATLAS_ASSET_CACHE || ".atlas/assets",
    private readonly offline = process.env.ATLAS_ASSET_OFFLINE === "1",
  ) {}

  async prepare() {
    await mkdir(this.root, { recursive: true });
  }

  async read({ url, hash, algorithm = "sha256" }: Source, load = () => download(url)) {
    const path = join(this.root, hash);
    const available = await verified(path, hash, algorithm);

    if (available) {
      return available;
    }

    if (this.offline) {
      throw new Error(`O cache precisa de uma cópia verificada de ${url}.`);
    }

    const bytes = await load();

    if (digest(algorithm, bytes) !== hash) {
      throw new Error(`Os bytes de ${url} diferem do digest registrado.`);
    }

    await write(path, bytes);

    return bytes;
  }

  async variant(source: string, hash: string, encode: () => Promise<Uint8Array>) {
    const path = join(this.root, `pixel-v2-${source}-${hash}`);
    const available = await verified(path, hash);

    if (available) {
      return available;
    }

    const bytes = await encode();

    if (digest("sha256", bytes) === hash) {
      await write(path, bytes);
    }

    return bytes;
  }
}

async function verified(
  path: string,
  hash: string,
  algorithm: Source["algorithm"] = "sha256",
) {
  const file = Bun.file(path);

  if (await file.exists()) {
    const bytes = await file.bytes();

    if (digest(algorithm, bytes) === hash) {
      return bytes;
    }
  }
}

async function write(path: string, bytes: Uint8Array) {
  const temporary = `${path}.${crypto.randomUUID()}.tmp`;

  try {
    await Bun.write(temporary, bytes);
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

function digest(algorithm: NonNullable<Source["algorithm"]>, bytes: Uint8Array) {
  return new Bun.CryptoHasher(algorithm).update(bytes).digest("hex");
}
