import { expect, test } from "bun:test";
import { betweenSections, sectionOrder } from "~/ui/header/order";

test("diz quando a navegação troca de seção, para levar o foco ao conteúdo", () => {
  const lessons = sectionOrder("/aulas");

  expect(betweenSections(lessons, sectionOrder("/questoes/abc"))).toBe(true);
  expect(betweenSections(sectionOrder("/caderno"), lessons)).toBe(true);
  expect(betweenSections(lessons, sectionOrder("/aulas/curso"))).toBe(false);
  expect(betweenSections(lessons, sectionOrder("/admin"))).toBe(false);
  expect(betweenSections(lessons, sectionOrder("/inexistente"))).toBe(false);
});
