import type { LessonStudyDto } from "@atlas/core";

export const study: LessonStudyDto = {
  concept: {
    title: "Mapa",
    definition: "Cada marca representa uma unidade.",
    outline: "Escala · Distância",
  },
  examples: [
    {
      sourceId: "questao",
      questionId: "questao",
      board: "Unesp",
      year: 2016,
      number: 12,
      support: "Uma carta do vale.",
      credit: "Arquivo público",
      situation: null,
      prompt: "Qual a escala?\n\nQuantas marcas?",
      method: "Observe a régua.",
      steps: ["Conte as marcas."],
      answer: "Resumo das duas respostas.",
      answerParts: ["Escala de um metro.", "Duas marcas."],
    },
  ],
  guided: {
    title: "Leitura de escalas",
    definition: "Uma marca vale um metro.",
    invite: "Escolha a medida.",
    refs: [{ label: "Atlas escolar", url: "https://example.org/escala" }],
    steps: [
      {
        label: "Medir",
        rows: [["Distância", "2 m"]],
        explanation: "Conte duas marcas.",
      },
    ],
  },
  application: {
    questionId: "questao",
    title: "Meça o rio.",
    number: 12,
    phase: "primeira",
    board: "Unesp",
    year: 2016,
  },
  unit: {
    title: "Mapas",
    opening: ["Leia as escalas."],
    lessons: [],
    terms: [["Régua", "Instrumento de medida."]],
  },
};
