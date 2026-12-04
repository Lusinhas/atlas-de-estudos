import type { Client } from "../fixtures";
import { exams } from "../public/seed";
import { reviewedJson } from "../transcriptions/mark";

export async function edition(client: Client) {
  const sample = await exams(client);
  const orphan = crypto.randomUUID();
  const db = client.env.DB;

  await db.batch([
    db
      .prepare("UPDATE questions SET kind='redacao',source_key='proposta' WHERE id=?")
      .bind(sample.question),
    db
      .prepare(`INSERT INTO questions(
        id,exam_id,number,statement,statement_text,metadata,created_at)
      VALUES(?,?,1,'[]','A órbita',${reviewedJson},'2099')`)
      .bind(orphan, crypto.randomUUID()),
  ]);

  return { ...sample, orphan };
}
