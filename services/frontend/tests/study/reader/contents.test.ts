import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NumberContext, numbering } from "~/features/reading/boxes";
import { entries, Fold, Outline } from "~/features/reading/contents";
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

const flow = {
  mode: "teoria" as const,
  modes: ["teoria", "exemplos", "exercicios", "rapida"] as const,
  path: "/aulas/medidas/medidas",
  complete: false,
  approved: false,
  missing: false,
  examples: 2,
  change: () => {},
};

function outline(kind: typeof Outline | typeof Fold, reading: Reading = data) {
  const links = entries(reading, "teoria");

  return renderToStaticMarkup(
    createElement(
      NumberContext,
      { value: numbering(links) },
      createElement(kind, { links, minutes: new Map([["unidades", 3]]), flow }),
    ),
  );
}

test("o sumário só aparece quando há dois ou mais destinos", () => {
  const one = { study: {}, lesson: { ...data.lesson, content: [] } };

  expect(outline(Outline, one)).toBe("");
  expect(outline(Fold, one)).toBe("");
});

test("o sumário numera as caixas, recua as subseções e mostra o progresso", () => {
  const markup = outline(Outline);

  expect(markup).toContain("Nesta aula");
  expect(markup).toContain('<span class="sheet-label">0 de 2 seções</span>');
  expect(markup).toContain('<li data-depth="0" data-status="open">');
  expect(markup).toContain(
    '<span class="st-outline-number" aria-hidden="true">1</span>',
  );
  expect(markup).toContain('<span class="st-outline-time">3 min</span>');
  expect(markup).toContain('<li data-depth="1" data-status="open"><a href="#medidas"');
});

test("o sumário lista o que vem depois com o modo e o estado de cada parte", () => {
  const markup = outline(Outline);
  const next = markup.slice(markup.indexOf("A seguir"));

  expect(next).toContain('href="/aulas/medidas/medidas?modo=exemplos"');
  expect(next).toContain("2 exemplos");
  expect(next).toContain('href="/aulas/medidas/medidas?modo=exercicios#verificacao"');
  expect(next).toContain("3 questões");
  expect(next).toContain("Bloqueada");
});

test("no celular o sumário abre num painel recolhível com o progresso", () => {
  const markup = outline(Fold);

  expect(markup).toStartWith('<details class="sheet st-fold disclosure">');
  expect(markup).toContain('<span class="st-fold-title">Sumário</span>');
  expect(markup).toContain('<span class="st-fold-progress">0 de 2 seções</span>');
  expect(markup).toContain('<nav aria-label="Nesta aula">');
});
