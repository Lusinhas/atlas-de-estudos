import type { ContentBlock } from "@atlas/core";

export const cases: ContentBlock[] = [
  { type: "heading", level: 3, text: "Resolução comentada" },
  { type: "list", ordered: true, items: ["Localize a fala de Rosa."] },
  { type: "paragraph", role: "question", text: "De quem era o ônibus?" },
  { type: "paragraph", role: "question", text: "Quem comenta a horta?" },
  { type: "paragraph", role: "body", text: "O ônibus era de Iara." },
  {
    type: "list",
    ordered: true,
    items: ["Localize o pronome.", "O ônibus era de Iara."],
  },
];
