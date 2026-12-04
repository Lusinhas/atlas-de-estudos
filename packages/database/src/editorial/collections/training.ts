import { areaSchema, trainingItemKindSchema } from "@atlas/core";
import {
  created,
  define,
  id,
  identity,
  integer,
  listing,
  nullable,
  optionalId,
} from "../contracts";

export const trainingTracks = define(
  {
    ...identity,
    ...listing,
    area: areaSchema.nullable(),
    coverAssetId: optionalId,
    ...created,
  },
  [{ field: "cover_asset_id", table: "assets" }],
);

export const trainingStages = define(
  { ...identity, ...listing, trackId: id, ...created },
  [{ field: "track_id", table: "training_tracks" }],
);

export const trainingItems = define(
  {
    id,
    stageId: id,
    kind: trainingItemKindSchema,
    lessonId: optionalId,
    questionId: optionalId,
    essayPromptId: optionalId,
    position: integer,
    note: nullable,
    ...created,
  },
  [
    { field: "stage_id", table: "training_stages" },
    { field: "lesson_id", table: "lessons" },
    { field: "question_id", table: "questions" },
    { field: "essay_prompt_id", table: "essay_prompts" },
  ],
  ["id"],
  (row) =>
    (row.kind === "lesson") === (row.lessonId !== null) &&
    (row.kind === "question") === (row.questionId !== null) &&
    (row.kind === "essay") === (row.essayPromptId !== null),
);
