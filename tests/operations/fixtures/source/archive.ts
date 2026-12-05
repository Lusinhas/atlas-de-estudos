import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Asset } from "../../../../packages/database/src/source";

export function writeSource(source: { root: string; assets: Asset[] }) {
  mkdirSync(source.root, { recursive: true });
  writeFileSync(join(source.root, "manifest.json"), JSON.stringify(source.assets));
}
