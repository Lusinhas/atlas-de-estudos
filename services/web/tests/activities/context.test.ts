import { expect, test } from "bun:test";

import type { ContentBlock } from "@atlas/core";
import { readingCards } from "../../src/pages/learn/reader/cards";
import { lessonViews } from "../../src/pages/learn/reader/navigation";
import { outline } from "../../src/pages/learn/reader/structure";

test("a transfer exercise has one prompt, followed by its reasoning in a disclosure", () => {
  const blocks: ContentBlock[] = [
    { type: "heading", level: 3, text: "Uma opinião na notícia" },
    { type: "paragraph", role: "question", text: "Quem opinou sobre o portão?" },
    { type: "list", ordered: true, items: ["Rui avaliou a largura."] },
    { type: "callout", tone: "warning", text: "Observe a atribuição." },
    { type: "source", text: "Conexão Escola", url: "https://example.org/discurso" },
    { type: "source", text: "Questão 12 · 1ª fase · Unesp 2016" },
  ];

  const parts = lessonViews(outline(blocks)).exercicios;

  expect(parts[0]).toMatchObject({ solutionFrom: 1, blocks: blocks.slice(1, 4) });
  expect(parts[1]).toMatchObject({ kind: "references", sources: blocks.slice(4) });
});

test("a method guide keeps each criterion with its explanation and original anchor", () => {
  const blocks: ContentBlock[] = [
    { type: "heading", level: 3, text: "Como escolher o método" },
    { type: "heading", level: 4, text: "A fala aparece entre aspas", id: "fala" },
    { type: "paragraph", role: "body", text: "Localize o falante." },
    { type: "heading", level: 3, text: "Outra seção", id: "outra" },
  ];

  const cards = readingCards(outline(blocks));

  expect(cards.map((card) => card.kind === "card" && card.role)).toEqual([
    "method",
    "theory",
  ]);
  expect(cards[0]?.kind === "card" && cards[0].chapters[1]).toMatchObject({
    id: "fala",
    blocks: [blocks[2]],
  });
});

test("a transfer separates quoted support without cutting a question inside the quote", () => {
  const title = { type: "heading", level: 3, text: "Leitura" } as const;
  const excerpt = "“Ele perguntou ‘Você ouviu?’ e saiu.”";
  const prompt = "Quem fez a pergunta?";
  const content: ContentBlock[] = [
    title,
    { type: "paragraph", role: "question", text: `${excerpt} ${prompt}` },
    { type: "list", ordered: true, items: ["Localize o falante."] },
    { type: "callout", tone: "warning", text: "Considere a fonte." },
  ];

  const exercise = lessonViews(outline(content)).exercicios[0];

  expect(exercise).toMatchObject({
    solutionFrom: 2,
    blocks: [
      { type: "paragraph", role: "lead", text: excerpt },
      { type: "paragraph", role: "question", text: prompt },
      ...content.slice(2),
    ],
  });
});

test("a question between two tables moves with its reasoning and keeps both tables in theory", () => {
  const table: ContentBlock = {
    type: "table",
    headers: ["Organelo"],
    rows: [["Golgi"]],
  };
  const lead: ContentBlock = {
    type: "paragraph",
    role: "body",
    text: "Uma célula salivar.",
  };
  const prompt: ContentBlock = {
    type: "paragraph",
    role: "question",
    text: "O que mudou?",
  };
  const answer: ContentBlock = {
    type: "callout",
    tone: "success",
    title: "Resposta",
    text: "A secreção.",
  };
  const parts = outline([
    { type: "heading", level: 2, text: "Energia", id: "energia" },
    lead,
    table,
    prompt,
    answer,
    lead,
    table,
  ]);
  const views = lessonViews(parts);

  expect(views.teoria[0]).toMatchObject({
    id: "energia",
    blocks: [lead, table, lead, table],
  });
  expect(views.exercicios).toHaveLength(1);
  expect(views.exercicios[0]).toMatchObject({
    theoryAnchor: "energia",
    blocks: [prompt, answer],
    solutionFrom: 1,
  });
});
