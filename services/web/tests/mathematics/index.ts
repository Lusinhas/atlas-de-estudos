import type { ContentBlock, FormulaGuideDto } from "@atlas/core";

export const guide: FormulaGuideDto = {
  idea: "Divida o total em partes iguais.",
  equations: ["Q=aT/b"],
  notes: ["Escolha o inteiro."],
  symbols: [["T", "total"]],
  example: {
    prompt: "Quantos lápis?",
    method: "Divida por três.",
    steps: ["2 \\times 4=8"],
    notes: ["Cada parte tem quatro."],
    answer: "Oito lápis.",
  },
};

export const content: ContentBlock[] = [
  { type: "heading", level: 2, text: "Introdução" },
  { type: "paragraph", role: "body", text: guide.idea },
  { type: "formula", display: true, tex: guide.equations[0] ?? "" },
  { type: "table", headers: ["Símbolo", "Significado"], rows: guide.symbols },
  { type: "heading", level: 3, text: "Exemplo" },
  { type: "list", ordered: true, items: guide.example?.steps ?? [] },
  { type: "callout", tone: "success", title: "Resposta", text: "Oito lápis." },
];
