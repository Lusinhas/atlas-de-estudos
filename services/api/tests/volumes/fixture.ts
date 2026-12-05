import { tar, utf8 } from "../../src/admin/transfer/archive";
import { manifest } from "../../src/admin/transfer/volumes/planning";
import { type Client, confirm } from "../fixtures";
import { courses, exams } from "../public/seed";
import { reviewed, reviewedJson } from "../transcriptions/mark";

export async function seed(client: Client) {
  await courses(client);
  const { exam } = await exams(client);
  const db = client.env.DB;
  const assets = await media(client);
  const id = assets[0]?.id;
  confirm(id, "Mídia do exercício");
  const questions = Array.from({ length: 251 }, () => crypto.randomUUID());
  const figure = JSON.stringify([
    { type: "figure", asset: { assetId: id, alt: "Gráfico" } },
  ]);
  const date = "2024-01-01T00:00:00.000Z";
  const essays = [crypto.randomUUID(), crypto.randomUUID()];
  const prompt = db.prepare(`INSERT INTO essay_prompts
    (id,slug,title,theme,year,context,metadata,created_at)
    VALUES(?,?,'Tema','Tema',2024,'[]',?,?)`);
  await db.batch(
    essays.map((essay, index) =>
      prompt.bind(
        essay,
        `tema-${index}`,
        index ? "{}" : JSON.stringify(reviewed),
        date,
      ),
    ),
  );

  await db
    .prepare(`INSERT INTO questions(id,exam_id,number,statement,
    statement_text,metadata,created_at)
    SELECT value,?,10+key,?,'Gráfico',${reviewedJson},? FROM json_each(?)`)
    .bind(exam, figure, date, JSON.stringify(questions))
    .run();

  return { assets, questions, essays };
}

async function media(client: Client) {
  const result = [];
  const date = "2024-01-01T00:00:00.000Z";
  const sample = new Uint8Array([82, 73, 70, 70, 195, 169, 0, 0, 87, 69, 66, 80]);

  for (let index = 0; index < 21; index++) {
    const id = crypto.randomUUID();
    const key = `media/${id}.webp`;

    await client.env.R2.put(key, sample);
    await client.env.DB.prepare(`INSERT INTO assets(id,key,bucket,mime,bytes,created_at)
      VALUES(?,?,'atlas-assets','image/webp',?,?)`)
      .bind(id, key, sample.length, date)
      .run();
    result.push({ id, key });
  }

  return result;
}

export async function clear(client: Client, keys: string[]) {
  for (const table of [
    "questions",
    "essay_prompts",
    "exams",
    "lessons",
    "modules",
    "courses",
    "assets",
    "institutions",
  ]) {
    await client.env.DB.prepare(`DELETE FROM ${table}`).run();
  }

  for (const key of keys) {
    await client.env.R2.delete(key);
  }
}

export async function restoreSubjects(client: Client, rows: unknown[], status: number) {
  const files = new Map([
    ["manifest.json", utf8.encode(manifest("subjects", 1, `${"0".repeat(32)}-1`))],
    ["content/subjects.json", utf8.encode(JSON.stringify(rows))],
  ]);
  const form = new FormData();
  const blob = await new Response(tar(files)).blob();

  form.set("file", blob, "atlas-00001-subjects.tar.gz");
  await client.json("admin/import", "POST", form, status);
}
