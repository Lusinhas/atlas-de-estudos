import catalog from "../../resources/pilots.json";
import { type Client, confirm } from "../fixtures";
import { courses, exams } from "../public/seed";
import { document as reading } from "../study/material";
import { reviewedJson } from "../transcriptions/mark";

export const lessonKey = "matematica--fracoes-como-medida-e-reparticao";
export const keys = catalog.lessons[lessonKey];
export const assessment = ["Copo", "Garrafa", "Pote"].map((name) => ({
  prompt: `${name}: que parte representa metade?`,
  choices: ["1/2", "1/3"],
  answer: "A",
  explanation: "Duas partes iguais formam o todo.",
}));

export async function setup(client: Client) {
  await courses(client);
  const { exam } = await exams(client);
  const db = client.env.DB;
  const document = {
    concept: null,
    unit: null,
    guided: null,
    examples: [
      { ...reading.examples[0], sourceId: keys[0] },
      {
        ...reading.examples[0],
        sourceId: "origem-parcial",
        board: "ITA",
        year: 2020,
        number: 12,
      },
    ],
    coursePosition: 1,
    courseTotal: 1,
    assessment,
  };

  await db.batch([
    db.prepare("UPDATE courses SET slug='matematica'"),
    db
      .prepare("UPDATE lessons SET slug=?,source_key=? WHERE published_at IS NOT NULL")
      .bind(lessonKey, lessonKey),
    db
      .prepare("INSERT INTO lesson_studies(source_key,document) VALUES(?,?)")
      .bind(lessonKey, JSON.stringify(document)),
  ]);

  const id = await db
    .prepare("SELECT id FROM lessons WHERE source_key=?")
    .bind(lessonKey)
    .first<string>("id");
  confirm(id, "Aula publicada");

  for (const [index, key] of keys.slice(0, 5).entries()) {
    await objective(db, exam, key, index + 2);
  }

  return id;
}

async function objective(db: D1Database, exam: string, key: string, number: number) {
  const id = crypto.randomUUID();
  const text = (value: string) =>
    JSON.stringify([{ type: "paragraph", role: "body", text: value }]);
  const choice = db.prepare(
    "INSERT INTO question_choices(id,question_id,letter,content) VALUES(?,?,?,?)",
  );

  await db.batch([
    db
      .prepare(`INSERT INTO questions(id,source_key,exam_id,number,kind,statement,metadata,answer,has_solution,created_at)
      VALUES(?,?,?,?,'objetiva',?,${reviewedJson},'A',1,'2024-03-04T00:00:00Z')`)
      .bind(id, key, exam, number, text("Quanto corresponde à metade?")),
    choice.bind(crypto.randomUUID(), id, "A", text("1/2")),
    choice.bind(crypto.randomUUID(), id, "B", text("1/3")),
    db
      .prepare(`INSERT INTO question_solutions(id,question_id,steps,parts,why,created_at)
      VALUES(?,?,'[]','[]','Divida o inteiro em duas partes iguais.','2024-03-04T00:00:00Z')`)
      .bind(crypto.randomUUID(), id),
  ]);
}
