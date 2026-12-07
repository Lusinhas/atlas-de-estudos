import type { Miniflare } from "miniflare";
import { material } from "./material";

export const exam = "907f834e-7c3f-403e-9b11-3c3dcaefe810";
export const question = "d6e29732-9e17-4060-8bbf-f8342c1a0760";
export const lesson = "c06d125b-1006-4fb9-8351-08c59ac35075";
export const editor = "conferencia";

export async function seed(host: Miniflare) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const timestamp = "2026-01-12T10:00:00Z";
  const blocks = (text: string) => JSON.stringify([{ type: "paragraph", text }]);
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
  const statements = [
    db
      .prepare(`
        INSERT INTO institutions (id, slug, name, short_name, created_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .bind("banca", "banca-local", "Banca de integração", "BL", timestamp),
    db
      .prepare(`
        INSERT INTO subjects (id, slug, name, area, created_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .bind("tema", "matematica", "Matemática", "matematica", timestamp),
    db
      .prepare(`
        INSERT INTO areas (id, slug, name, position, created_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .bind("matematica", "matematica", "Matemática", 3, timestamp),
    db
      .prepare(`
        INSERT INTO courses (
            id, slug, title, area, description, created_at
        )
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .bind(
        "curso",
        "matematica",
        "Matemática",
        "matematica",
        "Curso para a conferência local.",
        timestamp,
      ),
    db
      .prepare(`
        INSERT INTO modules (id, course_id, slug, title, created_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .bind("unidade", "curso", "medidas", "Medidas e escalas", timestamp),
    db
      .prepare(`
        INSERT INTO lessons (
            id, source_key, module_id, slug, title, content, reading_minutes,
            published_at, created_at
        )
        VALUES (?, 'unidades', ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        lesson,
        "unidade",
        "unidades",
        "Unidades do desenho",
        blocks("Um centímetro representa dez metros."),
        4,
        timestamp,
        timestamp,
      ),
    db
      .prepare(`
        INSERT INTO course_lessons (course_id, lesson_id, position)
        VALUES (?, ?, ?)
      `)
      .bind("curso", lesson, 1),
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

  await db.batch(statements);
  await material(host, timestamp, lesson);
}

export async function seedEditor(host: Miniflare, password: string) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const hash = await Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });
  await db
    .prepare(`
      INSERT INTO admin_users (id, username, password_hash, created_at)
        VALUES (?, ?, ?, ?)
    `)
    .bind(crypto.randomUUID(), editor, hash, "2026-01-12T10:00:00Z")
    .run();
}
