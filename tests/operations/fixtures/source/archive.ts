import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Media } from "../../../../scripts/deploy/media";

export function writeSource(source: Media) {
  mkdirSync(source.root, { recursive: true });
  writeFileSync(join(source.root, "assets.json"), JSON.stringify(source.assets));
}
