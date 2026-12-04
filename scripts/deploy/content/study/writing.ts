import type { z } from "zod";
import type {
  prompt,
  repertoire,
} from "../../../../packages/database/src/source/contracts";
import { type Bank, fields, identity, type References, Table } from "../schema";

type PromptSource = Pick<Bank, "manifest"> & { prompts: z.infer<typeof prompt>[] };

export function prompts(source: PromptSource, refs: References) {
  const rows = source.prompts.map((row) => ({
    id: identity("essay-prompt", row.sourceKey),
    institution_id: refs.institution(row.institutionSlug),
    ...fields(
      row,
      "sourceKey",
      "slug",
      "year",
      "title",
      "theme",
      "context",
      "sourceUrl",
    ),
    metadata: row.metadata ?? {},
    cover_asset_id: null,
    created_at: source.manifest.createdAt,
  }));

  return new Table("essay_prompts", rows);
}

export function repertoires(
  source: Pick<Bank, "manifest"> & { repertoires: z.infer<typeof repertoire>[] },
) {
  const rows = source.repertoires.map((row) => ({
    id: identity("essay-repertoire", row.sourceKey),
    ...fields(row, "sourceKey", "slug", "name", "author", "idea", "uses"),
    ...fields(row, "limitNote", "sourceUrl"),
    created_at: source.manifest.createdAt,
  }));

  return new Table("essay_repertoires", rows);
}
