import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const exams = sqliteTable(
  "exams",
  {
    id: text("id").primaryKey(),
    sourceKey: text("source_key"),
    institutionId: text("institution_id").notNull(),
    year: integer("year").notNull(),
    phase: text("phase").notNull().default(""),
    booklet: text("booklet").notNull().default(""),
    kind: text("kind").notNull().default("vestibular"),
    title: text("title").notNull(),
    sourceUrl: text("source_url"),
    answerUrl: text("answer_url"),
    questionCount: integer("question_count").notNull().default(0),
    metadata: text("metadata").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("exams_source_key_unique").on(table.sourceKey),
    uniqueIndex("exams_identity_uq").on(
      table.institutionId,
      table.year,
      table.phase,
      table.booklet,
    ),
    index("exams_chronology_idx").on(sql`"year" DESC`, table.id, table.institutionId),
    index("exams_year_idx").on(table.year),
  ],
);
