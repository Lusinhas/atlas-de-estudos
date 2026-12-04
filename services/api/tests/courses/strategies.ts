import {
  catalogDtoSchema,
  courseOutlineDtoSchema,
  dashboardDtoSchema,
  lessonDetailDtoSchema,
  lessonListDtoSchema,
  searchResultDtoSchema,
} from "@atlas/core";

import { type Client, confirm } from "../fixtures";
import { CourseFixture } from "./fixture";

export async function strategies(client: Client) {
  const subject = new CourseFixture(client.env.DB, "astronomia");
  const course = new CourseFixture(client.env.DB, "estrategias-de-prova");
  await subject.open();
  await course.open();

  const reading = await subject.lesson("planetas");
  const first = await course.lesson("conferir", { kind: "strategy" });
  await course.lesson("tempo", { kind: "advanced" });
  await course.lesson("rascunho", { draft: true });
  await subject.link(first);

  const list = await client.read(lessonListDtoSchema, "aulas?curso=astronomia");
  confirm(list.total === 1 && list.items[0]?.id === reading, "Coleções independentes");
  confirm(
    list.facets.courses.length === 1 && list.facets.courses[0]?.stageCount === 0,
    "Facetas só com disciplinas",
  );
  const outline = await client.read(courseOutlineDtoSchema, "cursos/astronomia");
  confirm(
    !outline.stages.length && outline.complements.length === 1,
    "Curso sem trilha conserva unidade e exclui estratégias da ponte",
  );

  await dedicated(client, first);
  const catalog = await client.read(catalogDtoSchema, "catalogo");
  const dashboard = await client.read(dashboardDtoSchema, "painel");

  confirm(
    catalog.totals.lessons === 1 && dashboard.counts.lessons === 1,
    "Totais da biblioteca alinhados",
  );
  confirm(dashboard.recentLessons[0]?.id === reading, "Início mostra a aula");

  const search = await client.read(
    searchResultDtoSchema,
    "busca?busca=orbita&limite=1",
  );
  confirm(
    search.lessons[0]?.id === reading && search.strategies?.length === 1,
    "Limites independentes por coleção",
  );
}

async function dedicated(client: Client, first: string) {
  const path = "estrategias-de-prova";
  const dedicated = await client.read(lessonListDtoSchema, "estrategias?porPagina=1");
  const previous = await client.read(lessonListDtoSchema, `aulas?curso=${path}`);

  confirm(
    dedicated.total === 2 && dedicated.items.length === 1 && previous.total === 2,
    "Paginação e filtro antigo retornam estratégias e aprofundamentos",
  );
  const current = await client.read(lessonDetailDtoSchema, "estrategias/conferir");
  const old = await client.read(lessonDetailDtoSchema, `aulas/${path}/conferir`);

  confirm(
    current.lesson.id === first && old.lesson.id === first,
    "Identidade da leitura",
  );
  await client.json("estrategias/rascunho", "GET", undefined, 404);
  await client.json("estrategias/planetas", "GET", undefined, 404);
  await client.json(`cursos/${path}`, "GET", undefined, 404);
}
