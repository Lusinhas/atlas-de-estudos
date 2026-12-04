import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { asset } from "../../../packages/database/src/source/contracts";
import { type MediaPackage, openAsset } from "../runtime";

export type Media = Pick<MediaPackage, "root" | "assets">;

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
    using file = openAsset(root, item.sourcePath, item.bytes);
    const hash = createHash("sha256").update(file.read()).digest("hex").slice(0, 24);

    if (
      keys.has(item.key) ||
      item.key !== `media/${hash}.webp` ||
      item.mime !== "image/webp"
    ) {
      throw new Error(`Figura duplicada ou com assinatura divergente: ${item.key}`);
    }

    keys.add(item.key);
  }

  return { root, assets };
}
