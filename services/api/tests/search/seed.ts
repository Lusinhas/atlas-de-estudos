import type { Client } from "../fixtures";
import { courses, exams } from "../public/seed";
import { reviewedJson } from "../transcriptions/mark";

export async function seed(client: Client) {
  await courses(client);
  await exams(client);
  const db = client.env.DB;
  const date = "2026-01-01T00:00:00Z";

  await db.batch([
    db.prepare(`UPDATE exams SET year=2027 WHERE institution_id IN
      (SELECT id FROM institutions WHERE slug IN ('unesp','santa-casa'))`),
    db.prepare(`UPDATE questions SET number=42,statement_text='Órbita do satélite'
      WHERE exam_id IN (SELECT e.id FROM exams e JOIN institutions i
        ON i.id=e.institution_id WHERE i.slug='unesp')`),
    db
      .prepare(`INSERT INTO questions(id,exam_id,number,statement,statement_text,
        metadata,created_at)
      SELECT ?,exam_id,43,'[{"type":"paragraph","text":"Lagoa e ecologia"}]','Lagoa e ecologia',${reviewedJson},created_at
      FROM questions WHERE number=42`)
      .bind(crypto.randomUUID()),
    db.prepare(`UPDATE questions SET statement_text='Unesp 2027, coenzima Q10'
      WHERE exam_id IN (SELECT e.id FROM exams e JOIN institutions i
        ON i.id=e.institution_id WHERE i.slug='enem')`),
    db.prepare("UPDATE lessons SET search_text='Unesp 2027 órbita'"),
    db
      .prepare(`INSERT INTO essay_prompts(id,slug,year,title,theme,context,metadata,created_at)
      VALUES(?,'memoria',2026,'Unesp 2027','Memória','[]',${reviewedJson},?)`)
      .bind(crypto.randomUUID(), date),
    db.prepare(`UPDATE institutions SET short_name='EC',name='Escola Central'
      WHERE slug='ufu'`),
  ]);
}

export async function edition(db: D1Database, ids: { exam: string; question: string }) {
  const subject = crypto.randomUUID();
  const date = "2026-01-01T00:00:00.000Z";

  await db.batch([
    db.prepare("UPDATE exams SET year=2016,phase='Redação' WHERE id=?").bind(ids.exam),
    db
      .prepare(`INSERT INTO subjects(id,slug,name,area,created_at)
      VALUES(?,'redacao','Redação','linguagens',?)`)
      .bind(subject, date),
    db
      .prepare(`UPDATE questions SET kind='redacao',difficulty='dificil',subject_id=?,
      statement_text='Redação: escreva sobre memória' WHERE id=?`)
      .bind(subject, ids.question),
    db.prepare(`UPDATE questions SET statement_text='Analise a redação desta frase'
      WHERE exam_id IN (SELECT e.id FROM exams e JOIN institutions i
        ON i.id=e.institution_id WHERE i.slug='enem')`),
    db
      .prepare(`INSERT INTO essay_prompts(id,slug,year,title,theme,context,metadata,created_at)
      VALUES(?,'memoria',2016,'Redação sobre memória','Memória','[]',${reviewedJson},?)`)
      .bind(crypto.randomUUID(), date),
  ]);
}
