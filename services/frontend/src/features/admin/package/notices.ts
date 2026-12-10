import { count } from "~/ui/count";
import type { Receipt } from "./receipt";

export interface Notice {
  message: string;
  links: [href: string, label: string][];
}

export function notices(receipt: Receipt): Notice[] {
  return [areas, courses, stages, drafts]
    .map((build) => build(receipt))
    .filter((notice) => notice !== undefined);
}

function areas({ createdAreas }: Receipt): Notice | undefined {
  if (!createdAreas.length) {
    return undefined;
  }

  return {
    message:
      "A importação criou categorias com o identificador como nome provisório. " +
      "Dê um nome a cada uma.",
    links: createdAreas.map((slug) => [
      `/admin/categorias/${encodeURIComponent(slug)}`,
      `Dar nome à categoria ${slug}`,
    ]),
  };
}

function courses({ createdCourses }: Receipt): Notice | undefined {
  if (!createdCourses.length) {
    return undefined;
  }

  return {
    message:
      "A importação criou disciplinas provisórias para receber as aulas sem etapa. " +
      "Revise o nome e a categoria de cada uma.",
    links: createdCourses.map(({ id, title }) => [
      `/admin/disciplinas/${encodeURIComponent(id)}`,
      `Revisar a disciplina ${title}`,
    ]),
  };
}

function stages({ createdModules }: Receipt): Notice | undefined {
  if (!createdModules.length) {
    return undefined;
  }

  const created = count(
    createdModules.length,
    "etapa provisória",
    "etapas provisórias",
  );

  return {
    message:
      `A importação criou ${created} para as aulas que chegaram sem etapa ` +
      "ou com uma etapa que este site não tem.",
    links: [["/admin/etapas?busca=importada", "Revisar as etapas criadas"]],
  };
}

function drafts({ draftLessons }: Receipt): Notice | undefined {
  if (!draftLessons) {
    return undefined;
  }

  const created = count(draftLessons, "aula nova entrou", "aulas novas entraram");

  return {
    message:
      `${created} como rascunho na etapa Aulas importadas. ` +
      "Revise e publique cada uma.",
    links: [["/admin/aulas", "Revisar as aulas"]],
  };
}
