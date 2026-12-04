import formats from "../../resources/formats.json";
import { type Client, confirm } from "../fixtures";
import { reviewedJson } from "../transcriptions/mark";

export async function fixture(client: Client) {
  const db = client.env.DB;
  const group = formats.find(
    (format) => format.board === "ufpr" && format.year === 2021,
  );
  const german = group?.variants.find((v) => v.key.endsWith("-alemao"));
  const spanish = group?.variants.find((v) => v.key.endsWith("-espanhol"));

  confirm(group && german && spanish, "Três PDFs verificados");
  const board = crypto.randomUUID();
  const meta = { totalOriginal: 60 };
  const section = {
    ...meta,
    relatedExamSourceKey: group.parent,
    includedNumbers: [1, 2, 3, 4],
  };

  await db
    .prepare(`INSERT INTO institutions(id,slug,name,short_name,created_at)
    VALUES(?, 'ufpr','Universidade Federal do Paraná','UFPR','2021-01-01')`)
    .bind(board)
    .run();

  const exam = db.prepare(`INSERT INTO exams(id,source_key,institution_id,year,phase,
    booklet,title,kind,source_url,metadata,created_at)
    VALUES(?,?,?,2021,'Fase única',?,?,'vestibular',?,?,'2021-01-01')`);

  const samples = [
    { key: group.parent, source: group.source, meta, count: 60 },
    { ...german, meta: section, count: 4 },
    { ...spanish, meta: section, count: 4 },
  ];
  const entries = samples.map((s) => ({ ...s, id: crypto.randomUUID() }));

  await db.batch(
    entries.map((s) =>
      exam.bind(s.id, s.key, board, s.key, s.key, s.source, JSON.stringify(s.meta)),
    ),
  );

  const [origin, de, es] = await Promise.all(
    entries.map((entry) => questions(db, entry)),
  );

  confirm(origin && de && es, "Cadernos de ensaio");

  return { origin, de, es, section, german };
}

async function questions(
  db: D1Database,
  entry: { id: string; count: number; source: string },
) {
  const ids = Array.from({ length: entry.count }, () => crypto.randomUUID());
  const insert = db.prepare(`INSERT INTO questions(id,exam_id,number,kind,statement,
    statement_text,created_at,source_url,page,code,metadata) VALUES(?,?,?,'objetiva','[]','','2021-01-01',?,3,?,${reviewedJson})`);

  await db.batch(
    ids.map((id, i) => insert.bind(id, entry.id, i + 1, entry.source, String(i + 1))),
  );

  return { ...entry, ids };
}

export type Fixture = Awaited<ReturnType<typeof fixture>>;
