import { question } from "~/platform/fixtures";

export const title = "Unidades do desenho";

export const done = {
  completed: true,
  completedAt: "2026-12-08T12:00:00.000Z",
  title,
};

export const lesson = {
  collection: "progress",
  recordId: "lesson:unidades",
  value: {
    ...done,
    lessonId: "unidades",
    href: "/aulas/matematica/unidades",
  },
};

export const activity = {
  collection: "progress",
  recordId: "training:item",
  value: {
    ...done,
    trainingId: "item",
    href: "/treinos/matematica",
  },
};

export const mistake = [
  {
    collection: "answer",
    recordId: question,
    value: {
      choice: "A",
      correct: false,
      title: "Questão 1",
      excerpt: "Qual é a razão entre vinte e dez?",
      href: `/questoes/${question}`,
    },
  },
  {
    collection: "setting",
    recordId: `question-error:${question}`,
    value: {
      id: question,
      reason: "calculo",
    },
  },
];
