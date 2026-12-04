import { createHash } from "node:crypto";
import { symlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Deployment } from "../fixtures";
import { isolatedCatalog } from "../history/catalog";
import type { Asset } from "../../../packages/database/src/source";

export function asset(key: string): Asset {
  return {
    key,
    bytes: 3,
    sourcePath: "file",
    mime: "image/webp",
    alt: "Figura",
  };
}

export function editionBucket(job: Deployment) {
  const root = isolatedCatalog(job);
  const api = join(root, "services/api");
  const media = join(api, "data/transcripts/media");
  symlinkSync(
    resolve(import.meta.dir, "../../../services/api/node_modules"),
    join(api, "node_modules"),
    "dir",
  );
  const assets = Array.from({ length: 64 }, (_, index) => {
    const body = Buffer.from(String(index));
    const hash = createHash("sha256").update(body).digest("hex").slice(0, 24);
    writeFileSync(join(media, hash), body);

    return { ...asset(`media/${hash}.webp`), sourcePath: hash, bytes: body.length };
  });
  writeFileSync(join(media, "manifest.json"), JSON.stringify(assets));

  return root;
}
