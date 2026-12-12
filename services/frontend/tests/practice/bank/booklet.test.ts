import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Exam } from "~/features/exams";
import { Book } from "~/features/exams";
import type { Question } from "~/features/questions/reader";
import { QuestionPage } from "~/features/questions/reader";
import { Side, type Viewer } from "~/ui/header";

const visitor: Viewer = {
  signedIn: false,
  name: "",
  staff: false,
  editorial: false,
  restricted: false,
  registration: false,
};
const book: Exam = {
  id: "verde",
  year: 2030,
  phase: "Fase 1",
  booklet: "Verde",
  title: "Caderno verde",
  institution: { slug: "exemplo", shortName: "Exemplo" },
};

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

test("the booklet sequence names the next step and the section like the other contexts", () => {
  const url = new URL("https://atlas.example/questoes/atual?caderno=verde");
  const html = renderToStaticMarkup(
    createElement(QuestionPage, {
      url,
      q: {
        id: "atual",
        number: 2,
        kind: "objetiva",
        difficulty: "medio",
        subject: { name: "Matemática" },
        exam: book,
        sequence: {
          kind: "caderno",
          scope: "verde",
          position: 2,
          total: 3,
          previous: { id: "antes", page: 1 },
          next: { id: "depois", page: 1 },
        },
      },
    }),
  );
  const side = renderToStaticMarkup(createElement(Side, { url, viewer: visitor }));

  expect(html).toContain("Próxima questão");
  expect(html).not.toContain("Próxima do caderno");
  expect(html.match(/2 de 3/g)).toEqual(["2 de 3"]);
  expect(html).toContain("Questão 2 de 3 no caderno");
  expect(html).not.toContain("na sequência");
  expect(text(html)).toContain("Disciplina: Matemática");
  expect(text(html)).toContain("Tipo: Objetiva");
  expect(text(html)).toContain("Dificuldade: Média");
  expect(side).toMatch(
    /href="\/provas"[^>]*aria-current="page"[^>]*>.*?Arquivo de provas/,
  );
  expect(side).not.toMatch(/href="\/questoes"[^>]*aria-current="page"/);
});

test("a question at the end of the list keeps both turns, with the missing one off", () => {
  const html = renderToStaticMarkup(
    createElement(QuestionPage, {
      url: new URL("https://atlas.example/questoes/ultima?lista=anos%3D2030"),
      q: {
        id: "ultima",
        number: 3,
        kind: "objetiva",
        difficulty: "",
        exam: book,
        sequence: {
          kind: "lista",
          scope: "anos=2030",
          position: 3,
          total: 3,
          previous: { id: "antes", page: 1 },
        },
      },
    }),
  );

  expect(html).toMatch(/<a class="button" href="\/questoes\/antes[^"]*">/);
  expect(html).toMatch(
    /<span class="button" aria-disabled="true"><span class="visually-hidden">Próxima questão/,
  );
  expect(html).toMatch(
    /<a class="button quiet" href="\/questoes\?anos=2030#q-ultima">/,
  );
});

test("the booklet head labels the booklet, the phase and the question count once", () => {
  const html = renderToStaticMarkup(
    createElement(Book, {
      url: new URL("https://atlas.example/provas/exemplo/2030"),
      exam: book,
      questions: { items: [], pageSize: 30, page: 1, total: 3 },
    }),
  );

  expect(text(html)).toContain("Caderno: Verde");
  expect(text(html)).toContain("Fase: Fase 1");
  expect(text(html)).toContain("Questões: 3");
  expect(text(html).match(/Questões:/g)).toHaveLength(1);
  expect(text(html)).toContain("Questões do caderno");
  expect(text(html)).not.toContain("neste caderno");
  expect(text(html)).not.toContain("Ano:");
});

function text(html: string) {
  return html.replace(/<[^>]+>/g, "");
}
