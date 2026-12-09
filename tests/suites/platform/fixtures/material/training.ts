import { assessment, check, type Database, example } from "./content";

export function training(db: Database, date: string, lesson: string) {
  return [
    db
      .prepare(`
        INSERT INTO training_tracks (id, slug, title, created_at)
        VALUES ('trilha', 'matematica', 'Matemática', ?)
      `)
      .bind(date),
    db
      .prepare(`
        INSERT INTO training_stages (
            id, track_id, slug, title, created_at
        )
        VALUES ('medicao', 'trilha', 'medicao', 'Medição', ?)
      `)
      .bind(date),
    db
      .prepare(`
        INSERT INTO training_items (
            id, stage_id, kind, lesson_id, created_at
        )
        VALUES ('item', 'medicao', 'lesson', ?, ?)
      `)
      .bind(lesson, date),
    db
      .prepare(`
        INSERT INTO lesson_studies (source_key, document)
        VALUES ('unidades', ?)
      `)
      .bind(
        JSON.stringify({
          unit: null,
          concept: null,
          guided: null,
          assessment,
          check,
          examples: [example],
          editorialComment: "Nota de revisão da aula",
        }),
      ),
  ];
}
