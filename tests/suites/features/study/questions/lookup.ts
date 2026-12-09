import { question } from "~/platform/fixtures";
import type { fixture } from "~/platform/hosting";

export type Site = Awaited<ReturnType<typeof fixture>>;

export type Database = Awaited<ReturnType<Site["host"]["getD1Database"]>>;

export const title = "Razão entre o número de candidatos e o número de vagas";

export function trainingQuestion(db: Database) {
  return db
    .prepare(`
      INSERT INTO training_items (
          id, stage_id, kind, question_id, position, note, created_at
      ) VALUES ('questao', 'medicao', 'question', ?, 10, ?, CURRENT_TIMESTAMP)
    `)
    .bind(question, title);
}
