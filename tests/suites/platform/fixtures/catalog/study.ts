import type { Miniflare } from "miniflare";
import { blocks, lesson } from "./ids";

type Database = Awaited<ReturnType<Miniflare["getD1Database"]>>;

export function studyRows(db: Database, timestamp: string) {
  return [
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
  ];
}
