import { expect, test } from "bun:test";
import { readingPages } from "~/features/lesson/sections/pages";

test("reúne os tópicos do roteiro e apresenta o conceito duplicado uma vez", () => {
  const chapters = [
    {
      id: "abertura",
      title: "Célula",
      blocks: [{ type: "paragraph", text: "Uma unidade viva." }],
    },
    {
      id: "atividade",
      title: "O braço",
      level: 2,
      blocks: [{ type: "paragraph", role: "lead", text: "Levante um livro." }],
    },
    {
      id: "fronteira",
      title: "A membrana",
      level: 3,
      blocks: [{ type: "paragraph", text: "Separa dois meios." }],
    },
  ];
  const concept = {
    title: "Estudo da célula",
    definition: "Estrutura e função.",
    sections: [
      { title: "A membrana", text: "Separa dois meios." },
      { title: "A membrana", text: "Outro conceito com o mesmo título." },
    ],
  };

  const { main, additional, rows } = readingPages(chapters, concept);
  expect(main.map(({ kind }) => kind)).toEqual(["topics", "preface", "theory"]);
  expect(additional).toEqual([]);
  expect(rows).toEqual([concept.sections[1]]);
});

test("abre a questão de aplicação no fim dos exercícios e no sumário", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { Page } = await import("~/features/study/screen");
  const url = "https://atlas.test/aulas/biologia/celulas";
  const data = {
    lesson: {
      id: "celulas",
      slug: "biologia--celulas",
      urlSlug: "celulas",
      title: "Células",
      course: { slug: "biologia", title: "Biologia" },
      content: [],
    },
    study: {
      application: {
        questionId: "membrana",
        title: "Identifique a membrana",
        board: "Banca",
        year: 2024,
        number: 1,
      },
    },
  };

  const exercises = renderToStaticMarkup(
    createElement(Page, { url: `${url}?modo=exercicios`, data }),
  );
  const theory = renderToStaticMarkup(createElement(Page, { url, data }));
  expect(exercises).toContain('href="#questoes-da-unidade"');
  expect(exercises).toContain('href="/questoes/membrana"');
  expect(exercises).toContain(
    '<dl class="facts"><div><dt>Banca:</dt><dd>Banca</dd></div>' +
      "<div><dt>Ano:</dt><dd>2024</dd></div><div><dt>Questão:</dt><dd>1</dd></div></dl>",
  );
  expect(exercises).toContain("Resolver questão");
  expect(theory).not.toContain('href="/questoes/membrana"');
});
