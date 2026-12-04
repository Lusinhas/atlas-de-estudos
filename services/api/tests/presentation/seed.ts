import type { Client } from "../fixtures";
import { reviewedJson } from "../transcriptions/mark";

export const legacy = "1º Dia - Caderno 3 - Branco – Reaplicação/PPL";
export const location = "Belém, Ananindeua e Marituba";
const editions = [
  ["enem", legacy, legacy],
  ["enem", "Aplicação regular", "1º dia · caderno azul"],
  ["enem", location, "2º dia · caderno cinza"],
  ["enem", "Aplicação digital", "Proposta de redação"],
  ["ufu", "2ª fase", "1º dia · Conhecimentos gerais"],
  ["ufu", "Avaliação de portfólio", "A"],
  ["unicamp", "Vagas Remanescentes", "Seleção · Biologia"],
  ["unicamp", "Vagas Olímpicas", "Seleção documental"],
];

export async function seed(client: Client) {
  const db = client.env.DB;
  const date = "2025-01-01";
  const records = [];
  const board = db.prepare(
    "INSERT INTO institutions(id,slug,name,short_name,created_at) VALUES(?,?,?,?,?)",
  );
  const exam = db.prepare(`INSERT INTO exams(id,institution_id,year,phase,booklet,title,
    metadata,created_at) VALUES(?,(SELECT id FROM institutions WHERE slug=?),2025,?,?,'A','{}',?)`);
  const item = db.prepare(`INSERT INTO questions(id,exam_id,number,statement,
    statement_text,metadata,created_at) VALUES(?,?,1,?,?,${reviewedJson},?)`);

  await db.batch(
    ["enem", "ufu", "unicamp"].map((slug) =>
      board.bind(crypto.randomUUID(), slug, slug, slug, date),
    ),
  );

  for (const [index, [slug, phase, booklet]] of editions.entries()) {
    const id = crypto.randomUUID();
    const question = crypto.randomUUID();
    const visible = statements[index] ?? [];
    const searchable =
      index === 0 ? "Compor oito compassos Escolha um modo." : "Legado";
    await db.batch([
      exam.bind(id, slug, phase, booklet, date),
      item.bind(question, id, JSON.stringify(visible), searchable, date),
    ]);
    records.push({ id, question });
  }

  return records;
}

const statements = [
  [{ type: "paragraph", role: "question", text: "Escolha um modo." }],
  [
    { type: "heading", text: "Um título", level: 2 },
    {
      type: "subitems",
      items: [
        { label: "a", blocks: [{ type: "paragraph", text: "Calcule a área." }] },
        { label: "b", blocks: [{ type: "paragraph", text: "Compare as figuras." }] },
      ],
    },
  ],
];
