import type { SourcePackage } from "../../runtime";
import { fields, identity, type References, Table } from "../schema";

export function training(source: SourcePackage, refs: References) {
  const created_at = source.manifest.createdAt;
  const tracks = source.tracks.map((row) => ({
    id: identity("training-track", row.slug),
    ...fields(row, "slug", "title", "description", "area", "position"),
    cover_asset_id: null,
    created_at,
  }));
  const stages = source.stages.map((row) => ({
    id: identity("training-stage", row.trackSlug + "/" + row.slug),
    track_id: refs.id("training-track", row.trackSlug),
    ...fields(row, "slug", "title", "description", "position"),
    created_at,
  }));

  return [new Table("training_tracks", tracks), new Table("training_stages", stages)];
}

export function items(source: SourcePackage, refs: References) {
  const rows = source.stages.flatMap((stage) => {
    const path = stage.trackSlug + "/" + stage.slug;

    return stage.items.map((item) => ({
      id: identity("training-item", path + "/" + item.position),
      stage_id: identity("training-stage", path),
      lesson_id: refs.id("lesson", item.lessonSlug),
      question_id: refs.id("question", item.questionSourceKey),
      essay_prompt_id: refs.id("essay-prompt", item.essayPromptSourceKey),
      ...fields(item, "kind", "position", "note"),
      created_at: source.manifest.createdAt,
    }));
  });

  return new Table("training_items", rows);
}
