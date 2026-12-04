import type { Database } from "bun:sqlite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ContentBlock, QuestionSolution } from "@atlas/core";
import type { Deployment } from "../fixtures";

interface Record {
  key: string;
  parent: string;
  url: string;
  number: number;
  before: {
    statement: ContentBlock[];
    context: ContentBlock[] | null;
    answer: string | null;
    choices: { letter: string; position: number; content: ContentBlock[] }[];
  };
  solution?: {
    archiveExternal?: boolean;
    before: QuestionSolution;
    original: QuestionSolution;
  };
}

export function external(job: Deployment, textOnly = false) {
  const path = join(
    import.meta.dir,
    "../../../services/api/data/transcripts/famema.json",
  );
  const rows: Record[] = JSON.parse(readFileSync(path, "utf8"));
  const review = rows.find(
    (r) =>
      r.solution?.archiveExternal &&
      r.before.choices.length &&
      (!textOnly || !JSON.stringify(r).includes('"type":"figure"')),
  );
  const older = review?.solution?.before;
  const proposed = review?.solution?.original;
  const exam = job.archive.exams[0];
  const question = job.archive.questions[0];

  if (!review || !older || !proposed || !exam || !question) {
    throw new Error("Falta uma questão de prova com resolução externa anterior.");
  }

  exam.sourceKey = review.parent;
  Object.assign(question, review.before, {
    sourceKey: review.key,
    examSourceKey: review.parent,
    sourceUrl: review.url,
    number: review.number,
    solution: older,
    hasSolution: true,
    metadata: { transcription: { status: "pending" }, note: "Anotação editorial" },
  });

  return { review, older, proposed };
}

export function read(db: Database, key: string) {
  const sql = `SELECT s.id,q.id AS question,s.created_at AS created,s.kind,s.author,s.steps,
  q.metadata->>'$.transcription.status' AS status,q.metadata->>'$.note' AS note,
  q.metadata->'$.solutionHistory' AS history FROM questions q
  JOIN question_solutions s ON q.id=s.question_id WHERE q.source_key=?`;
  const row = db
    .query<
      {
        id: string;
        question: string;
        created: string;
        kind: string;
        author: string;
        status: string;
        note: string;
        history: string | null;
        steps: string;
      },
      [string]
    >(sql)
    .get(key);

  if (!row) {
    throw new Error("Falta a resolução que será versionada.");
  }

  return {
    ...row,
    history: row.history === null ? null : JSON.parse(row.history),
    steps: JSON.parse(row.steps),
  };
}
