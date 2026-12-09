import type { Miniflare } from "miniflare";
import { blocks, exam, question } from "./ids";

type Database = Awaited<ReturnType<Miniflare["getD1Database"]>>;

const verified = JSON.stringify({
  transcription: {
    status: "verified",
    editorialComment: "Revisão interna da questão",
  },
  editorialComment: "Nota de revisão da questão",
  solutionReading: {
    provider: "Acervo",
    page: 2,
    editorialComment: "Nota do crédito",
  },
  hints: ["Identifique os dois valores.", "Divida vinte por dez."],
});

export function examRows(db: Database, timestamp: string) {
  return [
    db
      .prepare(`
        INSERT INTO exams (
            id, institution_id, year, title, question_count, metadata,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        exam,
        "banca",
        2026,
        "Caderno de aferição",
        1,
        JSON.stringify({
          totalOriginal: 1,
          editorialComment: "Nota de revisão da prova",
        }),
        timestamp,
      ),
    db
      .prepare(`
        INSERT INTO questions (
            id, exam_id, number, subject_id, statement, statement_text,
            answer, metadata, created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        question,
        exam,
        1,
        "tema",
        blocks("Qual é a razão entre vinte e dez?"),
        "Qual é a razão entre vinte e dez?",
        "B",
        verified,
        timestamp,
      ),
    db
      .prepare(`
        INSERT INTO question_choices (
            id, question_id, letter, content, position
        )
        VALUES (?, ?, ?, ?, ?)
      `)
      .bind("opcao-a", question, "A", blocks("Um"), 0),
    db
      .prepare(`
        INSERT INTO question_choices (
            id, question_id, letter, content, position
        )
        VALUES (?, ?, ?, ?, ?)
      `)
      .bind("opcao-b", question, "B", blocks("Dois"), 1),
  ];
}
