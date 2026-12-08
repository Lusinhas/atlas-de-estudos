import type { Miniflare } from "miniflare";

const figure = "medidas/escala.svg";
const drawing =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 24">' +
  '<path d="M2 20H118M2 5V20M60 10V20M118 5V20" fill="none" stroke="navy"/></svg>';
const text = [{ type: "paragraph", text: "Compare os comprimentos indicados." }];
const example = {
  sourceId: "escala-local",
  board: "BL",
  year: 2026,
  number: 1,
  prompt: "Qual é o comprimento do trajeto em metros?",
  method: "Use a escala indicada no desenho.",
  steps: ["Multiplique pela escala."],
  answer: "Dez metros.",
};
const context = [...text, { type: "figure", asset: { key: figure, alt: "Escala" } }];
const check = {
  prompt:
    "Numa planta na escala 1:500, uma parede mede 3 cm. " +
    "Qual é o comprimento real da parede?",
  choices: [
    { letter: "A", content: "15 m" },
    { letter: "B", content: "150 m" },
  ],
  answer: "A",
  explanation: "Em 1:500, 3 cm representam 1.500 cm, ou seja, 15 m.",
};
const assessment = [1, 2, 3].map((length) => ({
  prompt: `Se 1 cm representa 10 m, quantos metros correspondem a ${length} cm?`,
  choices: [String(length * 10), String(length * 100)],
  answer: "A",
  explanation: `Multiplique ${length} por 10 metros por centímetro.`,
}));

type Database = Awaited<ReturnType<Miniflare["getD1Database"]>>;

interface Bindings {
  MEDIA: { put(key: string, value: string): Promise<unknown> };
}

export async function material(host: Miniflare, date: string, lesson: string) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const { MEDIA } = await host.getBindings<Bindings>("atlas-backend");
  await MEDIA.put(figure, drawing);

  await db.batch([
    ...writing(db, date),
    ...training(db, date, lesson),
    ...strategy(db, date),
  ]);
}

function writing(db: Database, date: string) {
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

function training(db: Database, date: string, lesson: string) {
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

function strategy(db: Database, date: string) {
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
