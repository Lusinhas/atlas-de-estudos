import type { Client } from "../fixtures";
import { courses, exams } from "../public/seed";
import { document, figureKey, source } from "./material";

export async function seed(client: Client) {
  await courses(client);
  const ids = await exams(client);
  const db = client.env.DB;
  const order = ["orbita", "rascunho", "ondas"];
  const picture = Uint8Array.fromBase64(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aVksAAAAASUVORK5CYII=",
  );
  await client.env.R2.put(figureKey, picture, {
    httpMetadata: { contentType: "image/png" },
  });

  await db.batch([
    db
      .prepare("UPDATE questions SET source_key=? WHERE id=?")
      .bind(source, ids.question),
    db.prepare(
      `UPDATE lessons SET source_key='orbita',position=4
          WHERE published_at IS NOT NULL`,
    ),
    db.prepare("UPDATE lessons SET source_key='rascunho' WHERE published_at IS NULL"),
    db
      .prepare(`INSERT INTO lessons(
        id,source_key,module_id,slug,title,content,published_at,created_at)
      SELECT ?,'ondas',module_id,'fisica--ondas','Ondas','[]',published_at,created_at
      FROM lessons WHERE source_key='orbita'`)
      .bind(crypto.randomUUID()),
    db
      .prepare(
        "INSERT INTO course_study_orders(course_slug,lessons) VALUES('fisica',?)",
      )
      .bind(JSON.stringify(order)),
    db
      .prepare("INSERT INTO lesson_studies(source_key,document) VALUES('orbita',?)")
      .bind(JSON.stringify(document)),
    db
      .prepare(`INSERT INTO assets(id,key,bucket,mime,bytes,created_at)
      VALUES(?,?,'atlas-assets','image/png',?,'2025-01-01T00:00:00.000Z')`)
      .bind(crypto.randomUUID(), figureKey, picture.length),
  ]);

  return ids.question;
}
