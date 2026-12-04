import { lessonDetailDtoSchema, lessonListDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";

export async function transition(client: Client) {
  const db = client.env.DB;

  await db.batch([
    db.prepare("DROP TABLE lesson_studies"),
    db.prepare("DROP TABLE course_study_orders"),
  ]);

  const list = await client.read(lessonListDtoSchema, "aulas");
  const detail = await client.read(lessonDetailDtoSchema, "aulas/fisica/orbitas");

  confirm(list.total === 2, "Listagem durante a aplicação de migrações");
  confirm(
    detail.study === null && detail.lesson.content.length > 0,
    "Leitura anterior",
  );
  confirm(detail.previous?.urlSlug === "ondas", "Navegação anterior disponível");

  await db.prepare("CREATE TABLE lesson_studies(source_key TEXT)").run();
  await client.json("aulas/fisica/orbitas", "GET", undefined, 500);
}
