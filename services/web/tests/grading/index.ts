import type { QuestionChoiceDto } from "@atlas/core";

export const choices: QuestionChoiceDto[] = ["A", "B", "C", "D", "E"].map(
  (letter, position) => ({
    letter,
    position,
    id: `option-${letter}`,
    asset: null,
    content: [{ type: "paragraph", role: "body", text: `Alternativa ${letter}` }],
  }),
);
