import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Exam } from "~/features/exams";
import { Book } from "~/features/exams";
import type { Question } from "~/features/questions/reader";
import { QuestionPage } from "~/features/questions/reader";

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

  for (const parameter of ["caderno", "examId"]) {
    const url = new URL("https://atlas.example/questoes/compartilhada");
    url.searchParams.set(parameter, exam.id);
    const reader = renderToStaticMarkup(
      createElement(QuestionPage, {
        url,
        q: { ...question, nextQuestionId: "proxima" },
      }),
    );
    expect(reader).toContain('href="/questoes/proxima?caderno=segunda-versao"');
  }
});

test("a bank question offers the previous, the next and the way back to the list", () => {
  const exam: Exam = {
    id: "caderno",
    year: 2030,
    phase: "Fase 1",
    booklet: "",
    title: "Caderno azul",
    institution: { slug: "exemplo", shortName: "Exemplo" },
  };
  const scope = "anos=2030&pagina=2";
  const html = renderToStaticMarkup(
    createElement(QuestionPage, {
      url: new URL(
        `https://atlas.example/questoes/atual?lista=${encodeURIComponent(scope)}`,
      ),
      q: {
        id: "atual",
        number: 3,
        kind: "objetiva",
        difficulty: "",
        exam,
        sequence: {
          kind: "lista",
          scope,
          position: 20,
          total: 40,
          previous: { id: "antes", page: 2 },
          next: { id: "depois", page: 3 },
        },
      },
    }),
  );

  expect(html).toContain('href="/questoes/antes?lista=anos%3D2030%26pagina%3D2"');
  expect(html).toContain('href="/questoes/depois?lista=anos%3D2030%26pagina%3D3"');
  expect(html).toContain('href="/questoes?anos=2030&amp;pagina=2#q-atual"');
  expect(html).toContain("Voltar à lista");
  expect(html).toContain("Questão 20 de 40 na lista");
});
