import type { BankExampleDto, QuestionDetailDto } from "@atlas/core";
import { solution } from "../correction";

export const reference: BankExampleDto = {
  questionId: "ff0869d8-7b7a-4cf1-9a90-de767c9eeb90",
  board: "Fuvest",
  year: 2026,
  number: 2,
  focus: "Compare os falantes.",
};

export const question: QuestionDetailDto = {
  id: reference.questionId,
  number: 2,
  code: null,
  page: 2,
  kind: "objetiva",
  hasSolution: true,
  difficulty: null,
  subject: null,
  topic: null,
  answer: "B",
  metadata: {},
  sourceUrl: null,
  createdAt: "2026-12-01",
  exam: {
    id: "07c7ee18-f95c-42a3-977f-7d8a4bbc8cb9",
    kind: "vestibular",
    year: 2026,
    title: "Conhecimentos gerais",
    phase: "1ª fase",
    booklet: "Caderno A",
    institution: { slug: "fuvest", shortName: "Fuvest", name: "Fuvest" },
  },
  context: [{ type: "table", headers: ["Voz"], rows: [["Narrador"]] }],
  statementPreview: "Quem conta a história?",
  statement: [{ type: "paragraph", role: "question", text: "Quem conta a história?" }],
  choices: [
    {
      id: "b797b51a-d930-404f-97f6-97d7fac94ad2",
      letter: "B",
      position: 1,
      content: [{ type: "paragraph", role: "body", text: "A voz da personagem." }],
      asset: null,
    },
  ],
  solution,
  assets: [],
};
