import type { QuestionDetailDto } from "@atlas/core";

import { question as ordinary } from "../bank";

export const codes = ["01", "02", "04", "08", "16"];
export const question: QuestionDetailDto = {
  ...ordinary,
  kind: "discursiva",
  choices: [],
  metadata: { originalFormat: "Somatória", correctAssertionCodes: ["01", "02"] },
  answer: "03 (01 + 02).",
  statement: [
    { type: "quote", text: "Trecho do autor." },
    { type: "paragraph", role: "body", text: "Assinale o que for correto." },
    {
      type: "subitems",
      items: codes.map((label) => ({
        label,
        blocks: [
          { type: "paragraph", role: "body", text: `Afirmação de código ${label}.` },
        ],
      })),
    },
  ],
};
