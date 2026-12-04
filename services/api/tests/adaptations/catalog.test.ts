import { expect, test } from "bun:test";
import { studyDocument } from "@atlas/db";
import { ExampleCatalog } from "../../src/preparation/examples";
import type { SourceQuestion } from "../../src/preparation/source";
import { document, source } from "../study/material";

const legacy = studyDocument.parse(document).examples;
const editions = Array.from({ length: 9 }, (_, index) => ({
  sourceKey: `caso-${index}`,
  focus: "Compare a frequência à duração do período.",
}));
const catalog = new ExampleCatalog({ ondas: editions });

test("a seleção conta questões e edições reais incluindo a origem da adaptação", () => {
  const bank = questions();
  const repeatedSources = [...legacy, ...legacy];

  expect(catalog.forLesson("ondas", repeatedSources, bank)).toEqual(editions);

  bank.set("caso-0", {
    sourceKey: "caso-0",
    eligible: true,
    number: 2,
    board: " eneM ",
    year: 2010,
  });

  expect(() => catalog.forLesson("ondas", legacy, bank)).toThrow("dez edições");
});

function questions() {
  const bank = new Map<string, SourceQuestion>();
  const entry = { eligible: true, number: 1, board: "ENEM" };
  bank.set(source, { ...entry, sourceKey: source, year: 2010 });

  for (const [index, { sourceKey }] of editions.entries()) {
    bank.set(sourceKey, { ...entry, sourceKey, year: 2011 + index });
  }

  return bank;
}
