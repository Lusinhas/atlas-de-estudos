import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ContentBlock } from "@atlas/core";

type Snapshot = { content: ContentBlock[]; comments: { texto: string }[] };
type Revision = { sourceKey: string; before: Snapshot; after: Snapshot };

export function firstModel(): Revision {
  const file = join(import.meta.dir, "../../../services/api/data/models/enem.json");

  return JSON.parse(readFileSync(file, "utf8"))[0];
}
