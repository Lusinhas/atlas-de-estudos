import { expect, test } from "bun:test";
import { entries, sectionMinutes } from "~/features/reading/contents";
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

test("cada modo conserva a hierarquia e a ordem dos destinos", () => {
  expect(entries(data, "teoria")).toEqual([
    { id: "unidades", title: "Unidades", depth: 0 },
    { id: "representacao-fracoes", title: "Modelo de frações", depth: 1 },
    { id: "medidas", title: "Medidas", depth: 1 },
  ]);
  expect(entries(data, "exemplos")).toEqual([
    { id: "exemplo", title: "Exemplo adaptado de vestibular", depth: 0 },
    { id: "guiado", title: "Exemplo resolvido", depth: 0 },
  ]);
  expect(entries(data, "exercicios")).toEqual([
    { id: "verificacao", title: "Verificação da aula", depth: 0 },
    { id: "duas", title: "Duas partes", depth: 0 },
    { id: "questoes-da-unidade", title: "Aplique na prova", depth: 0 },
  ]);
  expect(entries(data, "rapida")).toEqual([]);
});

test("o tempo de leitura se divide entre as seções pelo tamanho do texto", () => {
  const lesson = {
    ...data.lesson,
    readingMinutes: 6,
    content: [
      { type: "heading", level: 2, id: "primeira", text: "Primeira" },
      { type: "paragraph", text: "um dois três quatro" },
      { type: "heading", level: 2, id: "segunda", text: "Segunda" },
      { type: "paragraph", text: "um dois três quatro cinco seis sete oito" },
    ],
  };
  const minutes = sectionMinutes({ ...data, lesson, study: {} });

  expect([...minutes]).toEqual([
    ["primeira", 2],
    ["segunda", 4],
  ]);
  expect(
    sectionMinutes({ ...data, lesson: { ...lesson, readingMinutes: 0 } }).size,
  ).toBe(0);
});
