import { context, type Database, drawing, figure, text } from "./content";

export function writing(db: Database, date: string) {
  return [
    db
      .prepare(`
        INSERT INTO assets (
            id, key, bucket, mime, bytes, alt, source_path, created_at
        )
        VALUES (
            'escala', ?, 'media', 'image/svg+xml', ?, 'Escala',
            'importacao/escala.svg', ?
        )
      `)
      .bind(figure, drawing.length, date),
    db
      .prepare(`
        INSERT INTO essay_prompts (
            id, slug, institution_id, year, title, theme, context,
            metadata, created_at
        )
        VALUES (
            'espaco', 'espaco', 'banca', 2026,
            'Escalas do espaço público', 'Mobilidade', ?,
            '{"transcription":{"status":"verified"}}', ?
        )
      `)
      .bind(JSON.stringify(context), date),
    db
      .prepare(`
        INSERT INTO essay_models (
            id, slug, prompt_id, board, year, title, theme, content,
            comments, created_at
        )
        VALUES (
            'trajeto', 'trajeto', 'espaco', 'BL', 2026,
            'Um trajeto a pé', 'Mobilidade', ?, '[]', ?
        )
      `)
      .bind(JSON.stringify(text), date),
    db
      .prepare(`
        INSERT INTO essay_repertoires (
            id, slug, name, idea, uses, created_at
        )
        VALUES (
            'mapas', 'mapas', 'Mapas de percurso', 'Comparar distâncias',
            '[]', ?
        )
      `)
      .bind(date),
  ];
}
