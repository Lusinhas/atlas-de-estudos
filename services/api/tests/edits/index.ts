import {
  adminImportReportDtoSchema,
  lessonDetailDtoSchema,
  lessonListDtoSchema,
} from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";
import { courses } from "../public/seed";
import { archive } from "./archive";
import { conflict } from "./race";

export { identity } from "./identity";

export async function revisions(client: Client) {
  await client.json("admin/import", "POST", archive(), 401);
  await login(client);
  await courses(client);
  const db = client.env.DB;
  await db
    .prepare(`UPDATE lessons SET source_key=CASE
    WHEN slug='rascunho' THEN slug ELSE 'orbitas' END`)
    .run();
  const path = "aulas/fisica/orbitas";
  const initial = await client.read(lessonDetailDtoSchema, path);
  const use = () =>
    client.read(adminImportReportDtoSchema, "admin/import", "POST", archive());

  const applied = await use();
  confirm(applied.report.updated.lessons === 2, "Aula publicada e rascunho revisados");
  const current = await client.read(lessonDetailDtoSchema, path);
  confirm(
    current.lesson.id === initial.lesson.id &&
      current.lesson.publishedAt === initial.lesson.publishedAt,
    "Identidade e publicação preservadas",
  );
  const found = await client.read(lessonListDtoSchema, "aulas?busca=eliptica");
  confirm(found.items[0]?.id === initial.lesson.id, "Índice de busca atualizado");
  await client.json("aulas/fisica/rascunho", "GET", undefined, 404);
  const replay = await use();
  confirm(replay.report.updated.lessons === 0, "Repetição idempotente");

  const original = JSON.stringify(initial.lesson.content);
  await db
    .prepare("UPDATE lessons SET content=? WHERE source_key='orbitas'")
    .bind(original)
    .run();
  await db.prepare("UPDATE lessons SET content='[]' WHERE source_key='rascunho'").run();
  await client.json("admin/import", "POST", archive(), 409);
  const kept = await client.read(lessonDetailDtoSchema, path);

  confirm(
    JSON.stringify(kept.lesson.content) === original,
    "Conflito deixa o pacote inteiro intacto",
  );

  await conflict(client);
}
