import type { Chapter } from "~/features/reading/content/chapters";
import type { Study } from "~/features/reading/publication";
import { readingPages } from "~/features/reading/sections";

export function theoryEntries(theory: Chapter[], study: Study) {
  const { main, additional } = readingPages(theory, study.concept);
  const links = main.flatMap((page) =>
    page.chapters
      .filter((chapter) => chapter.level !== undefined)
      .map(({ id, title, level }) => ({ id, title, level })),
  );

  if (study.fractionModel && theory.length) {
    links.splice(1, 0, {
      id: "representacao-fracoes",
      title: "Modelo de frações",
      level: 4,
    });
  }

  if (study.formulaRelation) {
    links.push({ id: "relacao-da-aula", title: "Leia a relação", level: 2 });
  }

  if (study.formulaGuide) {
    links.push({ id: "formulas-da-aula", title: "Fórmulas da aula", level: 2 });
  }

  if (study.concept) {
    links.push({ id: "materia-em-detalhe", title: "O assunto em detalhes", level: 2 });
  }

  for (const page of additional) {
    links.push(...page.chapters.map(({ id, title, level }) => ({ id, title, level })));
  }

  if (study.unit?.terms?.length) {
    links.push({ id: "conceitos-da-unidade", title: "Conceitos da unidade", level: 2 });
  }

  return links;
}
