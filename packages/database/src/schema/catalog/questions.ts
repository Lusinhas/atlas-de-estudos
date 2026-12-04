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
  examId: text("exam_id").notNull(),
  number: integer("number").notNull(),
  code: text("code"),
  subjectId: text("subject_id"),
  topicId: text("topic_id"),
  kind: text("kind").notNull().default("objetiva"),
  difficulty: text("difficulty"),
  statement: text("statement").notNull(),
  context: text("context"),
  statementText: text("statement_text").notNull().default(""),
  answer: text("answer"),
  sourceUrl: text("source_url"),
  page: integer("page"),
  metadata: text("metadata").notNull(),
  hasSolution: integer("has_solution", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
};

export const questions = sqliteTable("questions", fields, (table) => [
  uniqueIndex("questions_source_key_unique").on(table.sourceKey),
  index("questions_exam_order_idx").on(table.examId, table.number, table.id),
  index("questions_verified_exam_idx")
    .on(table.examId, table.number, table.id)
    .where(verified),
  index("questions_exam_idx").on(table.examId),
  index("questions_subject_idx").on(table.subjectId),
  index("questions_kind_idx").on(table.kind),
  index("questions_difficulty_idx").on(table.difficulty),
  index("questions_chronology_idx").on(sql`"created_at" DESC`, table.id),
  index("questions_created_idx").on(table.createdAt),
]);

export const studentQuestions = sqliteView("student_questions", {
  rowid: integer("rowid").notNull(),
  ...fields,
}).as(sql`SELECT q.rowid AS rowid, q.* FROM ${questions} q
  WHERE ${verified}`);

export const questionChoices = sqliteTable(
  "question_choices",
  {
    id: text("id").primaryKey(),
    questionId: text("question_id").notNull(),
    letter: text("letter").notNull(),
    content: text("content").notNull(),
    assetId: text("asset_id"),
    position: integer("position").notNull().default(0),
  },
  (table) => [
    uniqueIndex("question_choices_question_letter_uq").on(
      table.questionId,
      table.letter,
    ),
  ],
);

export const questionSolutions = sqliteTable(
  "question_solutions",
  {
    id: text("id").primaryKey(),
    questionId: text("question_id").notNull(),
    title: text("title"),
    steps: text("steps").notNull(),
    why: text("why"),
    parts: text("parts").notNull(),
    sourceProvider: text("source_provider"),
    sourceUrl: text("source_url"),
    sourcePage: integer("source_page"),
    author: text("author"),
    kind: text("kind").notNull().default("editorial"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("question_solutions_question_id_unique").on(table.questionId),
  ],
);
