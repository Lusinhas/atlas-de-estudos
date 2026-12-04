import type { SourcePackage } from "../../runtime";
import { fields, identity, type References, Table } from "../schema";

type PromptSource = Pick<SourcePackage, "prompts"> & {
  manifest: Pick<SourcePackage["manifest"], "createdAt">;
};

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

export function models(source: SourcePackage, refs: References) {
  const rows = source.models.map((row) => ({
    id: identity("essay-model", row.sourceKey),
    institution_id: refs.institution(row.institutionSlug),
    prompt_id: refs.id("essay-prompt", row.promptSourceKey),
    ...fields(row, "sourceKey", "slug", "board", "year", "title", "theme", "author"),
    ...fields(row, "genre", "score", "maxScore", "content", "comments", "sourceUrl"),
    ...fields(row, "criteriaUrl"),
    created_at: source.manifest.createdAt,
  }));

  return new Table("essay_models", rows);
}

export function repertoires(
  source: Pick<SourcePackage, "repertoires"> & Pick<PromptSource, "manifest">,
) {
  const rows = source.repertoires.map((row) => ({
    id: identity("essay-repertoire", row.sourceKey),
    ...fields(row, "sourceKey", "slug", "name", "author", "idea", "uses"),
    ...fields(row, "limitNote", "sourceUrl"),
    created_at: source.manifest.createdAt,
  }));

  return new Table("essay_repertoires", rows);
}
