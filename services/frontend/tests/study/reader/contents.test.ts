import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NumberContext, numbering } from "~/features/reading/boxes";
import { Contents, entries, Outline } from "~/features/reading/contents";
import type { Reading } from "~/features/reading/publication";

const data: Reading = {
  lesson: {
    id: "fracao",
    slug: "medidas",
    urlSlug: "medidas",
    title: "Medidas",
    readingMinutes: 4,
    content: [
      { type: "heading", level: 3, id: "unidades", text: "Unidades" },
      { type: "paragraph", text: "Partes de um inteiro." },
      { type: "heading", level: 4, id: "medidas", text: "Medidas" },
      { type: "paragraph", text: "Uma régua de cinco divisões." },
      { type: "heading", level: 3, id: "guiado", text: "Exemplo resolvido" },
      { type: "paragraph", text: "Cada parte vale um quinto." },
      {
        type: "paragraph",
        text: "Quanto valem duas partes?",
        activity: { kind: "exercise", id: "duas", title: "Duas partes" },
      },
      { type: "source", text: "Caderno de medidas" },
    ],
  },
  study: {
    examples: [{ prompt: "Quantas partes?", answer: "Cinco", steps: ["Conte."] }],
    application: { questionId: "partes", title: "Verificar as medidas" },
    fractionModel: { total: 5, selected: 2 },
  },
};

test("cada modo conserva a hierarquia, a ordem dos destinos e a referência final", () => {
  const source = { id: "aula-fontes-8", title: "Fontes da aula", depth: 0 };
  expect(entries(data, "teoria")).toEqual([
    { id: "unidades", title: "Unidades", depth: 0 },
    { id: "representacao-fracoes", title: "Modelo de frações", depth: 1 },
    { id: "medidas", title: "Medidas", depth: 1 },
    source,
  ]);
  expect(entries(data, "exemplos")).toEqual([
    { id: "exemplo", title: "Exemplo adaptado de vestibular", depth: 0 },
    { id: "guiado", title: "Exemplo resolvido", depth: 0 },
    source,
  ]);
  expect(entries(data, "exercicios")).toEqual([
    { id: "verificacao", title: "Verificação da aula", depth: 0 },
    { id: "duas", title: "Duas partes", depth: 0 },
    { id: "questoes-da-unidade", title: "Aplique na prova", depth: 0 },
    source,
  ]);
  expect(entries(data, "rapida")).toEqual([]);
});

test("as caixas só recebem número quando há duas ou mais no modo", () => {
  const numbers = numbering(entries(data, "teoria"));

  expect([...numbers]).toEqual([
    ["unidades", 1],
    ["aula-fontes-8", 2],
  ]);
  expect(numbering([{ id: "verificacao", depth: 0 }]).size).toBe(0);
});

test("o botão do sumário só abre um menu quando há dois ou mais destinos", () => {
  const one = { study: {}, lesson: { ...data.lesson, content: [] } };
  const render = (reading: Reading) =>
    renderToStaticMarkup(
      createElement(Contents, { links: entries(reading, "exercicios") }),
    );

  expect(render(one)).toBe("");
  const markup = render(data);
  const target = markup.match(/popoverTarget="([^"]+)"/i)?.[1];
  expect(target).toBeTruthy();
  expect(markup).toContain(`id="${target}" popover="auto"`);
  expect(markup).toContain('href="#duas"');
  expect(markup).toContain("Sumário da aula");
});

test("o sumário numera as caixas e recua as subseções sem número", () => {
  const links = entries(data, "teoria");
  const markup = renderToStaticMarkup(
    createElement(
      NumberContext,
      { value: numbering(links) },
      createElement(Outline, { links }),
    ),
  );

  expect(markup).toContain('aria-labelledby="');
  expect(markup).toContain("Nesta aula");
  expect(markup).toContain(
    '<li data-depth="0"><a href="#unidades" data-invert="">' +
      '<span class="st-outline-number" aria-hidden="true">1</span>',
  );
  expect(markup).toContain(
    '<li data-depth="1"><a href="#medidas" data-invert="">' +
      '<span class="st-outline-number" aria-hidden="true"></span>',
  );
});
