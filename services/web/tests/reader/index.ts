import type { ContentBlock } from "@atlas/core";

export const exercise: ContentBlock[] = [
  { type: "heading", level: 4, text: "Problema de aprofundamento" },
  { type: "paragraph", role: "question", text: "Qual é a relação expressa?" },
  { type: "list", ordered: true, items: ["Examine as duas orações."] },
  { type: "callout", tone: "success", title: "Resposta", text: "É concessiva." },
];

export const theory: ContentBlock[] = [
  { type: "heading", level: 4, text: "A oração principal" },
  { type: "paragraph", role: "body", text: "Leia o trecho." },
  { type: "source", text: "Obra completa", url: "https://example.org/obra" },
  { type: "paragraph", role: "body", text: "O argumento continua." },
];
