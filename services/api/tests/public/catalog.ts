import {
  catalogDtoSchema,
  dashboardDtoSchema,
  examDetailDtoSchema,
  lessonDetailDtoSchema,
  lessonListDtoSchema,
  questionDetailDtoSchema,
  questionListDtoSchema,
  searchResultDtoSchema,
} from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { library } from "./library";
import { boards, courses, exams } from "./seed";

export async function publication(client: Client) {
  await courses(client);
  const ids = await exams(client);
  const catalog = catalogDtoSchema.parse(await client.json("catalogo"));

  confirm(catalog.totals.institutions === 12, "Catálogo de doze instituições");
  confirm(catalog.totals.lessons === 1, "Disponibilidade pública");
  const slugs = catalog.institutions.map((item) => item.slug);
  confirm(slugs.join(",") === [...boards].sort().join(","), "Ordem das instituições");

  const combined = await client.json(`questoes?instituicoes=${boards.join(",")}`);
  confirm(combined.total === 12, "Seleção conjunta de todas as instituições");

  for (const slug of boards.slice(-4)) {
    const list = await client.json(`questoes?instituicoes=${slug}`);
    const { total, items } = questionListDtoSchema.parse(list);

    confirm(total === 1 && items[0]?.exam.institution.slug === slug, `Filtro ${slug}`);
  }

  const lessons = lessonListDtoSchema.parse(await client.json("aulas"));
  const detail = lessonDetailDtoSchema.parse(await client.json("aulas/fisica/orbitas"));

  confirm(lessons.total === 1 && detail.lesson.content.length === 1, "Aula publicada");
  const bookmark = await client.read(lessonDetailDtoSchema, "aulas/fisica--orbitas");
  confirm(bookmark.lesson.id === detail.lesson.id, "Marcador migrado do caderno");
  await library(client);
  await client.json("aulas/fisica/rascunho", "GET", undefined, 404);

  const exam = examDetailDtoSchema.parse(await client.json(`provas/${ids.exam}`));
  const question = questionDetailDtoSchema.parse(
    await client.json(`questoes/${ids.question}`),
  );
  const dashboard = dashboardDtoSchema.parse(await client.json("painel"));
  const search = searchResultDtoSchema.parse(await client.json("busca?busca=orbita"));

  confirm(exam.questions.total === 1 && question.number === 1, "Leitura da prova");
  confirm(dashboard.counts.questions === 12, "Contagem do painel");
  confirm(
    search.lessons.length === 1 && search.questions.length > 0,
    "Busca FTS com acento",
  );
}
