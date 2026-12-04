import { readdirSync, readFileSync } from "node:fs";
import { contentSchema } from "@atlas/core";
import { z } from "zod";

const comment = z.object({ foco: z.string().optional(), texto: z.string().min(1) });
const snapshot = z.object({ content: contentSchema, comments: z.array(comment) });
const revision = z.object({
  sourceKey: z.string().min(1),
  before: snapshot,
  after: snapshot,
  promptKey: z.string().min(1).optional(),
});

export type ModelRevision = z.infer<typeof revision>;

export function modelRevisions() {
  const root = new URL("../../../services/api/data/models/", import.meta.url);
  const result = new Map<string, ModelRevision>();

  for (const file of readdirSync(root)
    .filter((name) => name.endsWith(".json"))
    .sort()) {
    const rows = JSON.parse(readFileSync(new URL(file, root), "utf8"));

    for (const row of revision.array().parse(rows)) {
      if (result.has(row.sourceKey)) {
        throw new Error("Revisão repetida de modelo de redação: " + row.sourceKey);
      }

      result.set(row.sourceKey, row);
    }
  }

  return result;
}
