import { expect, test } from "bun:test";

import { referencesLast } from "../../src/pages/learn/reader/references/collect";

import { citation } from "../../src/pages/learn/reader/references/format";
import { referenceRows } from "../../src/pages/learn/reader/references/rows";

test("the migrated bibliography separates publication, title and annotation", () => {
  const result = citation({
    type: "source",
    text: "Ciberdúvidas · Adversativas ou concessivas? · Compara as construções.",
    url: "https://example.org/concessao",
  });

  expect(result.publisher).toBe("Ciberdúvidas");
  expect(result.title).toBe("Adversativas ou concessivas?");
  expect(result.note).toBe("Compara as construções.");
});

test("structured references retain the provider, page and consultation date", () => {
  const item = {
    type: "source" as const,
    provider: "Arquivo municipal",
    url: "https://example.org/catalogo",
    text: "Mapa histórico",
    page: 15,
    accessedAt: "2025-03-01",
  };

  const rows = referenceRows([item, { ...item, page: 19 }]);

  expect(rows[0]?.item).toMatchObject({
    publisher: "Arquivo municipal",
    title: "Mapa histórico",
    page: 15,
    accessedAt: "2025-03-01",
  });
  expect(rows[1]?.item.page).toBe(19);
  expect(rows[1]?.key).not.toEqual(rows[0]?.key);
});

test("references from several imported sections share a final panel and keep anchors", () => {
  const section = {
    kind: "chapter",
    id: "one",
    level: 2,
    style: "theory",
    blocks: [],
  } as const;
  const source = {
    type: "source",
    url: "https://example.org/a",
    text: "Obra",
  } as const;
  const ordered = referencesLast([
    { kind: "references", id: "early", sources: [source] },
    { ...section, blocks: [] },
    { kind: "references", id: "later", sources: [source] },
  ]);

  expect(ordered.map((part) => part.id)).toEqual(["one", "early"]);
  expect(ordered.at(-1)).toMatchObject({
    aliases: ["later"],
    sources: [source, source],
  });
});

test("shared resources collect notes while pages, timecodes and print works survive", () => {
  const base = { type: "source" as const, url: "https://example.org/fracoes" };
  const sources = [
    { ...base, text: "Atlas · Frações", context: "Na aula: Divisões" },
    { ...base, text: "Atlas · Frações · Compara os inteiros." },
    { ...base, text: "Atlas · Frações · Identifica a unidade." },
    { ...base, text: "Atlas · Frações · Compara os inteiros." },
    { ...base, text: "Trecho · 26:57", context: "Na aula: Equivalência" },
    { ...base, text: "Trecho · 28:33" },
    { ...base, text: "Frações", page: 2 },
    { type: "source" as const, text: "Edição impressa" },
    { type: "source" as const, text: "Edição impressa" },
  ];
  const rows = referenceRows(sources);

  expect(rows).toHaveLength(6);
  expect(rows[0]?.descriptions).toEqual([
    "Compara os inteiros.",
    "Identifica a unidade.",
  ]);
  expect(rows[1]?.descriptions).toEqual(["Na aula: Equivalência"]);
  expect(rows[2]?.descriptions).toEqual([]);
  expect(rows[3]?.item.page).toBe(2);
});

test("an exam prompt ending in a question belongs to the note, unlike a work title", () => {
  const reference = citation({
    type: "source",
    text: [
      "Questão 6",
      "Prova complementar",
      "Unifesp 2022",
      "Identifique a substância pura.",
      "Qual dos materiais contém uma única substância?",
    ].join(" · "),
  });
  const work = citation({ type: "source", text: "Atlas · Qual é a unidade?" });

  expect(reference.title).toBe("Prova complementar · Unifesp 2022");
  expect(reference.note).toBe(
    "Identifique a substância pura. · Qual dos materiais contém uma única substância?",
  );
  expect(work.title).toBe("Qual é a unidade?");
  expect(work.note).toBeUndefined();
});
