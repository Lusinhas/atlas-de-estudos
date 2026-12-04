import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const trainingTracks = sqliteTable(
  "training_tracks",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    area: text("area"),
    coverAssetId: text("cover_asset_id"),
    position: integer("position").notNull().default(0),
    createdAt: text("created_at").notNull(),
  },
  (table) => [uniqueIndex("training_tracks_slug_unique").on(table.slug)],
);

export const trainingStages = sqliteTable(
  "training_stages",
  {
    id: text("id").primaryKey(),
    trackId: text("track_id").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    position: integer("position").notNull().default(0),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("training_stages_track_slug_uq").on(table.trackId, table.slug),
  ],
);

export const trainingItems = sqliteTable(
  "training_items",
  {
    id: text("id").primaryKey(),
    stageId: text("stage_id").notNull(),
    kind: text("kind").notNull(),
    lessonId: text("lesson_id"),
    questionId: text("question_id"),
    essayPromptId: text("essay_prompt_id"),
    position: integer("position").notNull().default(0),
    note: text("note"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    index("training_items_stage_position_idx").on(table.stageId, table.position),
  ],
);
