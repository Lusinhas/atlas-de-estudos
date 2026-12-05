import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { mediaDigest } from "@atlas/storage/catalog";
import { asset } from "../../../packages/database/src/source/contracts";
import type { TransferAsset } from "../objects/assets";
import { type Asset, openAsset } from "../runtime";

export type Media = { root: string; assets: TransferAsset[] };

export function editionMedia(): Media {
  const path = new URL(
    "../../../services/api/data/transcripts/media/",
    import.meta.url,
  );
  const root = fileURLToPath(path);
  const raw = JSON.parse(readFileSync(new URL("manifest.json", path), "utf8"));
  const assets = asset.array().parse(raw);
  const keys = new Set<string>();

  for (const item of assets) {
    const expected = mediaDigest(item.key);

    if (!expected || keys.has(item.key) || item.mime !== "image/webp") {
      throw new Error(`Figura duplicada ou com assinatura divergente: ${item.key}`);
    }

    readMedia(root, item, expected);
    keys.add(item.key);
  }

  return { root, assets };
}

export function readMedia(
  root: string,
  asset: Asset,
  expected = mediaDigest(asset.key),
) {
  using file = openAsset(root, asset.sourcePath, asset.bytes);
  const body = file.read();

  if (
    expected &&
    !createHash("sha256").update(body).digest("hex").startsWith(expected)
  ) {
    throw new Error(`O conteúdo da figura diverge da chave: ${asset.key}`);
  }

  return body;
}
