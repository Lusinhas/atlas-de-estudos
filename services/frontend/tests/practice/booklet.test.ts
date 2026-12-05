import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Book } from "~/features/practice/catalog";
import type { Exam } from "~/features/practice/catalog/exams";
import type { Question } from "~/features/practice/question/reader";

test("a booklet row preserves the selected variant when opening a question", () => {
  const exam: Exam = {
    id: "segunda-versao",
    year: 2030,
    phase: "Fase 1",
    booklet: "Verde",
    title: "Caderno verde",
    institution: { slug: "exemplo", shortName: "Exemplo" },
  };
  const question: Question = {
    id: "compartilhada",
    number: 7,
    code: "07",
    kind: "objetiva",
    difficulty: "facil",
    exam,
  };

  const html = renderToStaticMarkup(
    createElement(Book, {
      url: new URL("https://atlas.example/provas/exemplo/2030?caderno=segunda-versao"),
      exam,
      questions: { items: [question], pageSize: 30, page: 1, total: 1 },
    }),
  );

  expect(html).toContain('href="/questoes/compartilhada?caderno=segunda-versao"');
});
