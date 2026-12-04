import { expect, test } from "bun:test";

import type { ContentBlock } from "@atlas/core";
import { readingCards } from "../../src/pages/learn/reader/cards";
import { lessonViews } from "../../src/pages/learn/reader/navigation";
import { outline, passages } from "../../src/pages/learn/reader/structure";
import { cases } from "./index";

test("imported worked steps follow their own question and the second answer occurs once", () => {
  const views = lessonViews(outline(cases));
  const first = views.exemplos[0];
  const second = views.exercicios[0];
  const solution: ContentBlock[] = [
    { type: "list", ordered: true, items: ["Localize o pronome."] },
    {
      type: "callout",
      tone: "success",
      title: "Resposta",
      text: "O ônibus era de Iara.",
    },
  ];

  expect(first).toMatchObject({ blocks: [cases[3], cases[1]] });
  expect(second).toMatchObject({ blocks: [cases[2], ...solution] });

  if (second?.kind !== "chapter") {
    throw new Error("Expected a separate practice exercise");
  }

  expect(readingCards(views.teoria)).toHaveLength(0);
  const cards = readingCards(views.exemplos);
  expect(cards).toHaveLength(1);
  expect(cards[0]).toMatchObject({
    role: "example",
    chapters: [{ style: "example" }],
  });
  expect(second.title).toBe("Primeiro exercício");

  const sections = passages(second);
  expect(sections.map((part) => part.solution)).toEqual([false, true]);
  expect(sections[1]?.blocks).toEqual(solution);
});

test("an additional explanation absent from the imported steps remains accessible", () => {
  const content = [...cases];
  content[4] = {
    type: "paragraph",
    role: "body",
    text: "A data também muda no relato.",
  };

  const chapters = lessonViews(outline(content)).exercicios;

  expect(chapters[0]).toMatchObject({ blocks: [content[2], content[5], content[4]] });
});
