import { expect, test } from "bun:test";

import type { ContentBlock } from "@atlas/core";
import { readingCards } from "../../src/pages/learn/reader/cards";
import { outline } from "../../src/pages/learn/reader/structure";

test("theory remains continuous while a prerequisite list gets its own card", () => {
  const rows: ContentBlock[] = [
    { type: "heading", level: 2, text: "Discurso" },
    { type: "heading", level: 4, text: "A fala de origem" },
    { type: "paragraph", role: "body", text: "Ana pede a palavra." },
    { type: "heading", level: 4, text: "O relato" },
    { type: "paragraph", role: "body", text: "Bia apresenta as falas." },
    { type: "heading", level: 3, text: "Rever em aulas anteriores" },
    { type: "list", ordered: false, items: ["Pessoa gramatical"] },
  ];
  const cards = readingCards(outline(rows));

  expect(cards.map((card) => card.kind === "card" && card.role)).toEqual([
    "theory",
    "review",
  ]);
  expect(cards[0]?.kind === "card" && cards[0].chapters.length).toBe(3);
});

test("sibling sections and the case after the opening list get independent cards", () => {
  const title = (text: string, level: 2 | 4): ContentBlock => ({
    type: "heading",
    level,
    text,
  });
  const text: ContentBlock = { type: "paragraph", role: "body", text: "A cena." };
  const sections = outline(
    [
      title("Uma ponte", 2),
      text,
      title("Notícia", 4),
      text,
      title("A estação", 4),
      text,
      title("Outra leitura", 2),
      text,
      title("Uma nova cena", 2),
      text,
    ],
    { start: 0, end: 4 },
  );
  const starts = readingCards(sections).flatMap((part) =>
    part.kind === "card" ? [part.chapters[0]?.title] : [],
  );

  expect(starts).toEqual(["Uma ponte", "A estação", "Outra leitura", "Uma nova cena"]);
});

test("an opening and its glossary practice share one card without losing the answer", () => {
  const definition: ContentBlock = {
    type: "paragraph",
    role: "body",
    text: "As palavras de quem fala.",
  };
  const question: ContentBlock = {
    type: "paragraph",
    role: "question",
    text: "Quem falou?",
  };
  const answer: ContentBlock = { type: "callout", tone: "success", text: "Ana." };

  const cards = readingCards(
    outline([
      { type: "heading", level: 3, text: "Primeiro olhar" },
      { type: "paragraph", role: "body", text: "Leia o relato." },
      { type: "heading", level: 4, text: "discurso direto" },
      definition,
      question,
      answer,
    ]),
  );
  const chapters = cards.flatMap((card) => (card.kind === "card" ? card.chapters : []));

  expect(cards.map((card) => card.kind === "card" && card.role)).toEqual(["opening"]);
  expect(chapters[1]?.blocks).toEqual([definition, question, answer]);
});

test("o desenvolvimento sem título e sua tabela permanecem com o último tópico", () => {
  const section = outline(
    [
      { type: "heading", level: 2, text: "O sentido do arrasto" },
      { type: "paragraph", role: "lead", text: "Observe a bolinha." },
      { type: "heading", level: 4, text: "Condições de uso" },
      { type: "paragraph", role: "body", text: "No alto, o arrasto se anula." },
      { type: "paragraph", role: "body", text: "Na descida, ele aponta para cima." },
      {
        type: "table",
        headers: ["Movimento", "Arrasto"],
        rows: [["Desce", "Para cima"]],
      },
      { type: "heading", level: 2, text: "Outra situação" },
      { type: "paragraph", role: "body", text: "Agora há vento." },
    ],
    { start: 0, end: 4 },
  );
  const cards = readingCards(section);
  const first = cards[0];

  expect(cards).toHaveLength(2);
  expect(first?.kind === "card" && first.chapters.at(-1)?.blocks.at(-1)?.type).toBe(
    "table",
  );
});
