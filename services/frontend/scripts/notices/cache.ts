import { AssetCache } from "../assets/cache";
import { download } from "../assets/cache/download";

interface Source {
  url: string;
  integrity: string;
}

const origins = new Set([
  "https://raw.githubusercontent.com",
  "https://registry.npmjs.org",
]);
const digestSizes = { sha256: 32, sha384: 48, sha512: 64 };

export class NoticeCache {
  private readonly files: AssetCache;
  private readonly pending = new Map<string, Promise<Uint8Array>>();

  constructor(
    root = process.env.ATLAS_NOTICE_CACHE || ".atlas/notices",
    offline = process.env.ATLAS_ASSET_OFFLINE === "1" ||
      process.env.ATLAS_NOTICE_OFFLINE === "1",
  ) {
    this.files = new AssetCache(root, offline);
  }

  async read({ url, integrity }: Source, load = () => fetchNotice(url)) {
    publicSource(url);
    const [algorithm, encoded] = integrity.split("-");
    if (
      !(algorithm === "sha256" || algorithm === "sha384" || algorithm === "sha512") ||
      !encoded
    ) {
      throw new Error("Algoritmo de integridade do aviso inválido.");
    }

    const digest = Buffer.from(encoded, "base64");
    if (
      digest.length !== digestSizes[algorithm] ||
      integrity !== `${algorithm}-${digest.toString("base64")}`
    ) {
      throw new Error("Digest de integridade do aviso inválido.");
    }

    const existing = this.pending.get(integrity);
    if (existing) {
      return existing;
    }

    const saving = this.files
      .prepare()
      .then(() =>
        this.files.read({ url, hash: digest.toString("hex"), algorithm }, load),
      );
    this.pending.set(integrity, saving);

    try {
      return await saving;
    } finally {
      this.pending.delete(integrity);
    }
  }
}

export function fetchNotice(url: string) {
  publicSource(url);
  return download(url, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
  });
}

function publicSource(address: string) {
  const url = new URL(address);

  if (
    !origins.has(url.origin) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "O aviso precisa de uma origem pública de pacotes ou código-fonte.",
    );
  }
}
