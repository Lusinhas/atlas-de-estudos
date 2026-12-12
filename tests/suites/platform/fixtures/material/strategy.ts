import { assessment, type Database, text } from "./content";

export function strategy(db: Database, date: string) {
  return [
    db
      .prepare(`
        INSERT INTO areas (id, slug, name, position, created_at)
        VALUES ('linguagens', 'linguagens', 'Linguagens', 2, ?)
      `)
      .bind(date),
    db
      .prepare(`
        INSERT INTO courses (
            id, slug, title, area, description, created_at
        )
        VALUES (
            'estrategia', 'estrategias-de-prova', 'Estratégias de prova',
            'linguagens', 'Leitura de dados', ?
        )
      `)
      .bind(date),
    db
      .prepare(`
        INSERT INTO modules (id, course_id, slug, title, created_at)
        VALUES ('metodo', 'estrategia', 'metodo', 'Método', ?)
      `)
      .bind(date),
    db
      .prepare(`
        INSERT INTO lessons (
            id, module_id, slug, title, content, published_at, created_at
        )
        VALUES ('mapa', 'metodo', 'mapa', 'Interpretar um mapa', ?, ?, ?)
      `)
      .bind(
        JSON.stringify([
          { type: "heading", level: 2, text: "Ler a legenda" },
          { type: "paragraph", text: "Localize a escala no mapa." },
          { type: "heading", level: 2, text: "Comparar distâncias" },
          ...text,
        ]),
        date,
        date,
      ),
    db
      .prepare(`
        INSERT INTO lesson_studies (source_key, document)
        VALUES ('mapa', ?)
      `)
      .bind(JSON.stringify({ assessment })),
  ];
}
