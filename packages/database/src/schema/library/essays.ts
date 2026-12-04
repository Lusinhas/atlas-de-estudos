import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  sqliteView,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { verified } from "../transcription";

const fields = {
  id: text("id").primaryKey(),
  sourceKey: text("source_key"),
  slug: text("slug").notNull(),
  institutionId: text("institution_id"),
  year: integer("year").notNull(),
  title: text("title").notNull(),
  theme: text("theme").notNull(),
  context: text("context").notNull(),
  sourceUrl: text("source_url"),
  coverAssetId: text("cover_asset_id"),
  createdAt: text("created_at").notNull(),
  metadata: text("metadata").notNull().default("{}"),
};

export const essayPrompts = sqliteTable("essay_prompts", fields, (table) => [
  uniqueIndex("essay_prompts_source_key_unique").on(table.sourceKey),
  uniqueIndex("essay_prompts_slug_unique").on(table.slug),
  index("essay_prompts_verified_year_idx")
    .on(sql`"year" DESC`, table.slug)
    .where(verified),
]);

export const studentEssayPrompts = sqliteView("student_essay_prompts", {
  rowid: integer("rowid").notNull(),
  ...fields,
}).as(sql`SELECT p.rowid AS rowid, p.* FROM ${essayPrompts} p
  WHERE ${verified}`);

export const essayModels = sqliteTable(
  "essay_models",
  {
    id: text("id").primaryKey(),
    sourceKey: text("source_key"),
    slug: text("slug").notNull(),
    promptId: text("prompt_id"),
    institutionId: text("institution_id"),
    board: text("board").notNull().default(""),
    year: integer("year").notNull(),
    title: text("title").notNull(),
    theme: text("theme").notNull(),
    author: text("author"),
    genre: text("genre"),
    score: text("score"),
    maxScore: text("max_score"),
    content: text("content").notNull(),
    comments: text("comments").notNull(),
    sourceUrl: text("source_url"),
    criteriaUrl: text("criteria_url"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("essay_models_source_key_unique").on(table.sourceKey),
    uniqueIndex("essay_models_slug_unique").on(table.slug),
  ],
);

export const essayRepertoires = sqliteTable(
  "essay_repertoires",
  {
    id: text("id").primaryKey(),
    sourceKey: text("source_key"),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    author: text("author"),
    idea: text("idea").notNull().default(""),
    uses: text("uses").notNull(),
    limitNote: text("limit_note"),
    sourceUrl: text("source_url"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("essay_repertoires_source_key_unique").on(table.sourceKey),
    uniqueIndex("essay_repertoires_slug_unique").on(table.slug),
  ],
);
