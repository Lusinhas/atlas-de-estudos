import type { Client } from "../fixtures";
import { reviewed } from "./mark";

export async function seed(client: Client) {
  const db = client.env.DB;
  const board = crypto.randomUUID();
  const exam = crypto.randomUUID();
  const ids = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
  const essays = [crypto.randomUUID(), crypto.randomUUID()];
  const date = "2026-01-01T00:00:00.000Z";

  const item = db.prepare(`INSERT INTO questions
    (id,source_key,exam_id,number,statement,context,statement_text,metadata,created_at)
    VALUES(?,?,?,?,?,?,?,?,?)`);
  const prompt = db.prepare(`INSERT INTO essay_prompts
    (id,source_key,slug,institution_id,year,title,theme,context,metadata,created_at)
    VALUES(?,?,?,?,2026,?,'Tema',?,?,?)`);
  const blocks = (text: string) => JSON.stringify([{ type: "paragraph", text }]);

  await db.batch([
    db
      .prepare("INSERT INTO institutions VALUES(?,?,?,?,?)")
      .bind(board, "ufpr", "Universidade", "UFPR", date),
    db
      .prepare(`INSERT INTO exams(id,institution_id,year,title,metadata,created_at)
      VALUES(?,?,2026,'Caderno original','{}',?)`)
      .bind(exam, board, date),
    ...ids.map((id, i) => {
      const text = i === 1 ? "marcador sigiloso adaptado" : "Conte a área.";

      return item.bind(
        id,
        `teste-${i}`,
        exam,
        i + 1,
        blocks(text),
        blocks(text),
        text,
        JSON.stringify(i === 1 ? {} : reviewed),
        date,
      );
    }),
    ...essays.map((id, i) => {
      const slug = i ? "oficina-pendente" : "oficina-conferida";

      return prompt.bind(
        id,
        slug,
        slug,
        board,
        slug,
        blocks("marcador de apoio"),
        JSON.stringify(i ? { transcription: { status: "pending" } } : reviewed),
        date,
      );
    }),
  ]);

  await seedTraining(client, ids, essays);

  return { exam, ids, essays };
}

export type Sample = Awaited<ReturnType<typeof seed>>;

async function seedTraining(client: Client, ids: string[], essays: string[]) {
  const db = client.env.DB;
  const track = crypto.randomUUID();
  const stage = crypto.randomUUID();
  const item = db.prepare(`INSERT INTO training_items
    (id,stage_id,kind,question_id,essay_prompt_id,created_at)
    VALUES(?,?,?,?,?,'2026-01-01')`);

  await db.batch([
    db
      .prepare(`INSERT INTO training_tracks(id,slug,title,created_at)
      VALUES(?,'originais','Originais','2026-01-01')`)
      .bind(track),
    db
      .prepare(`INSERT INTO training_stages(id,track_id,slug,title,created_at)
      VALUES(?,?,'leia','Leitura','2026-01-01')`)
      .bind(stage, track),
    ...ids.map((id) => item.bind(crypto.randomUUID(), stage, "question", id, null)),
    ...essays.map((id) => item.bind(crypto.randomUUID(), stage, "essay", null, id)),
  ]);
}
