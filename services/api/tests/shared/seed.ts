import { type Client, confirm } from "../fixtures";
import { exams } from "../public/seed";
import { reviewedJson } from "../transcriptions/mark";

export async function joint(client: Client) {
  await exams(client);
  const db = client.env.DB;
  const row = await db
    .prepare(`SELECT q.id AS question,e.id AS exam,e.institution_id AS board
    FROM questions q JOIN exams e ON e.id=q.exam_id JOIN institutions i ON i.id=e.institution_id
    WHERE i.slug='famerp' LIMIT 1`)
    .first<{ question: string; exam: string; board: string }>();

  confirm(row, "Prova original");
  await db.batch([
    db
      .prepare("UPDATE exams SET year=2013,metadata=? WHERE id=?")
      .bind(
        JSON.stringify({ sharedInstitutions: ["Unicamp", "Unicamp", "FAMERP"] }),
        row.exam,
      ),
    db
      .prepare("UPDATE questions SET source_key='proposta-conjunta' WHERE id=?")
      .bind(row.question),
    db
      .prepare(`INSERT INTO essay_prompts(id,source_key,slug,institution_id,year,title,theme,context,metadata,created_at)
      VALUES(?,'proposta-conjunta','proposta-conjunta',?,2013,'Proposta','Tema','[]',${reviewedJson},'2024-01-01')`)
      .bind(crypto.randomUUID(), row.board),
  ]);

  return row;
}
