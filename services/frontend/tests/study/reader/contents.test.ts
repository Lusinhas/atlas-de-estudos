import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Contents } from "~/features/reading/contents";
import { entries } from "~/features/reading/contents/entries";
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
  const source = { id: "aula-fontes-8", title: "Fontes da aula" };
  expect(entries(data, "teoria")).toEqual([
    { id: "unidades", title: "Unidades", level: 3 },
    { id: "representacao-fracoes", title: "Modelo de frações", level: 4 },
    { id: "medidas", title: "Medidas", level: 4 },
    source,
  ]);
  expect(entries(data, "exemplos")).toEqual([
    { id: "exemplo", title: "Exemplo adaptado de vestibular" },
    { id: "guiado", title: "Exemplo resolvido", level: 3 },
    source,
  ]);
  expect(entries(data, "exercicios")).toEqual([
    { id: "verificacao", title: "Verificação da aula" },
    { id: "duas", title: "Duas partes" },
    { id: "questoes-da-unidade", title: "Aplique na prova" },
    source,
  ]);
});

test("o botão do sumário só abre um menu quando há dois ou mais destinos", () => {
  const one = { study: {}, lesson: { ...data.lesson, content: [] } };
  const render = (reading: Reading) =>
    renderToStaticMarkup(
      createElement(Contents, { data: reading, mode: "exercicios" }),
    );

  expect(render(one)).toBe("");
  const markup = render(data);
  const target = markup.match(/popoverTarget="([^"]+)"/i)?.[1];
  expect(target).toBeTruthy();
  expect(markup).toContain(`id="${target}" popover="auto"`);
  expect(markup).toContain('href="#duas"');
});
