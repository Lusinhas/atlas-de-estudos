import { type Client, confirm } from "../fixtures";
import { reviewedJson } from "../transcriptions/mark";

export async function variants(client: Client) {
  const db = client.env.DB;
  const parent = crypto.randomUUID();
  const variant = crypto.randomUUID();
  const board = crypto.randomUUID();
  const rootKey = "curso-2026-ingles";
  const section = { relatedExamSourceKey: rootKey, includedNumbers: [2, 3] };
  const insert = db.prepare(`INSERT INTO exams(id,source_key,institution_id,year,phase,
    booklet,title,source_url,metadata,created_at)
    VALUES(?,?,?,2026,'Única',?,?,'https://escola.test/2026.pdf',?,'2026-01-01')`);
  const meta = (addition: object) => JSON.stringify({ totalOriginal: 5, ...addition });

  await db.batch([
    db
      .prepare(
        "INSERT INTO institutions(id,slug,name,short_name,created_at) VALUES(?,?,?,?,?)",
      )
      .bind(board, "escola", "Escola", "EC", "2026-01-01"),
    insert.bind(parent, rootKey, board, "Inglês", "Referência", meta({})),
    insert.bind(
      variant,
      "curso-2026-espanhol",
      board,
      "Espanhol",
      "Espanhol",
      meta(section),
    ),
  ]);

  const group = await questions(client, parent, [1, 2, 3, 4, 5]);
  const translated = await questions(client, variant, [2, 3]);
  const expected = [group[0], ...translated, group[3], group[4]];

  confirm(expected.every(Boolean), "Cinco posições de referência");

  return { parent, variant, group, translated, expected, section };
}

async function questions(client: Client, exam: string, numbers: number[]) {
  const db = client.env.DB;
  const entries = numbers.map((number) => ({ number, id: crypto.randomUUID() }));
  const insert = db.prepare(`INSERT INTO questions(id,exam_id,number,kind,statement,
    statement_text,created_at,metadata) VALUES(?,?,?,'discursiva','[]',?,'2026-01-01',${reviewedJson})`);

  await db.batch(
    entries.map(({ number, id }) =>
      insert.bind(id, exam, number, `Questão ${number} do arquivo`),
    ),
  );

  return entries.map(({ id }) => id);
}
