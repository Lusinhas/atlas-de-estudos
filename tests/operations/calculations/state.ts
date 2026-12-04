import type { Database } from "bun:sqlite";
import type { Deployment } from "../fixtures";
import type { Item } from "./catalog";

const selected = `SELECT s.id,q.id AS question,s.steps,q.metadata->>'$.transcription.status' AS status
  FROM questions q JOIN question_solutions s ON s.question_id=q.id WHERE q.source_key=?`;

export function read(db: Database, key: string) {
  const row = db
    .query<
      { id: string; question: string; steps: string; status: string | null },
      [string]
    >(selected)
    .get(key);

  if (!row) {
    throw new Error(`Resolução ausente no teste: ${key}.`);
  }

  return { ...row, steps: JSON.parse(row.steps) };
}

export function addLegacy(job: Deployment, sport: Item) {
  const question = job.archive.questions[0];

  if (!question) {
    throw new Error("Falta a questão de teste.");
  }

  Object.assign(question, {
    sourceKey: sport.sourceKey,
    hasSolution: true,
    solution: sport.before,
    metadata: { transcription: { status: "pending" } },
  });
}

export function protect(db: Database, questions: string[]) {
  db.exec("CREATE TEMP TABLE protected_review(id TEXT)");

  for (const id of questions) {
    db.query("INSERT INTO protected_review VALUES (?)").run(id);
  }

  db.exec(`CREATE TEMP TRIGGER keep_review BEFORE UPDATE OF metadata ON questions
    WHEN OLD.id IN (SELECT id FROM protected_review)
    AND OLD.metadata->>'$.transcription.status'='verified'
    AND NEW.metadata->>'$.transcription.status' IS NOT 'verified'
    BEGIN SELECT RAISE(ABORT,'A aprovação não pode oscilar'); END`);
}
