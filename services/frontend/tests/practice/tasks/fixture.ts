import type { Question } from "~/features/questions/reader";

export const base: Question = {
  id: "q",
  number: 1,
  kind: "objetiva",
  difficulty: "medio",
  exam: {
    id: "exam",
    year: 2030,
    phase: "Única",
    title: "Teste",
    booklet: "Azul",
    institution: { slug: "atlas" },
  },
};
