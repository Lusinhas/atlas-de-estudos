import { expect, test } from "bun:test";

import { readingGroups } from "../../src/pages/writing/support/groups";
import { paragraph, source } from "./index";

test("Fuvest instructions and attributed prose retain their type and order", () => {
  const instruction = paragraph("Leia os textos a seguir.");
  const excerpt = paragraph("A partir de então, Einstein dedicou-se à pesquisa.");
  const credit = source("André Krell");
  const task = paragraph("Com base nos textos apresentados, redija uma dissertação.");
  const blocks = [instruction, excerpt, credit, task];
  const groups = readingGroups(blocks);

  expect(groups.map((group) => group.kind)).toEqual(["plain", "prose", "plain"]);
  expect(groups[1]?.sources).toEqual([credit]);
  expect(groups.flatMap((group) => [...group.blocks, ...group.sources])).toEqual(
    blocks,
  );
});

test("a leading author and unattributed prose stay in their original positions", () => {
  const byline = source("Por Ygor Salles");
  const text = paragraph("A partir do advento do computador, os costumes mudaram.");
  const groups = readingGroups([byline, text]);

  expect(groups[0]?.blocks).toEqual([byline]);
  expect(groups[1]?.blocks).toEqual([text]);
  expect(groups.every((group) => !group.sources.length)).toBe(true);
});

test("a writing prompt's source retains its translation credit before the next instruction", () => {
  const quote = paragraph("Trecho para a análise.");
  const credit = source(
    "ABELARDO, Pedro. São Paulo: Abril, 1979, tradução: Ruy Afonso",
  );
  const next = paragraph("Com base no trecho, redija uma dissertação.");
  const groups = readingGroups([quote, credit, paragraph("da Costa Nunes."), next]);

  expect(groups).toHaveLength(2);
  expect(groups[0]?.sources[0]?.text).toBe(`${credit.text} da Costa Nunes.`);
  expect(groups[1]?.blocks).toEqual([next]);
});
