import type { Database } from "bun:sqlite";
import { expect } from "bun:test";

const source = "https://www.vestibular.uerj.br/anexos/242/2o_EQ_prova.pdf";
const metadata = { group: "treino", external: true, pageCount: 1, local: "revisado" };

export const sample = {
  sourceKey: "treino-ext--uerj-2024-1-fase",
  institutionSlug: "uerj",
  title: "Título editorial da escola",
  year: 2024,
  phase: "1ª fase",
  booklet: "2º Exame de Qualificação",
  kind: "vestibular" as const,
  questionCount: 1,
  sourceUrl: source + "#page=13",
  metadata,
};

export function restoreSample(db: Database) {
  db.query("UPDATE exams SET metadata=?, source_url=?, title=? WHERE source_key=?").run(
    JSON.stringify(metadata),
    sample.sourceUrl,
    sample.title,
    sample.sourceKey,
  );
  db.exec(`UPDATE exams SET source_url='https://example.com/prova-revisada.pdf'
    WHERE source_key='treino-ext--uerj-2025-1-fase'`);
}

export function checkSample(db: Database) {
  const row = db.query(
    "SELECT source_url,title,metadata FROM exams WHERE source_key=?",
  );
  const booklet = row.get(sample.sourceKey) as {
    source_url: string;
    title: string;
    metadata: string;
  };

  expect(booklet.source_url).toBe(source);
  expect(booklet.title).toBe(sample.title);
  expect(JSON.parse(booklet.metadata)).toMatchObject({
    ...metadata,
    missingNumbers: [41],
    qualificationExam: 2,
    totalOriginal: 60,
  });
  expect(row.get("treino-ext--uerj-2025-1-fase")).toMatchObject({
    source_url: "https://example.com/prova-revisada.pdf",
  });
}
