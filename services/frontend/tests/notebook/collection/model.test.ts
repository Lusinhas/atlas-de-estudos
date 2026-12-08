import { expect, test } from "bun:test";
import { describe } from "~/features/notebook/collection/model";
import type { Entry } from "~/features/notebook/database";

function entry(collection: string, value: Entry["value"]): Entry {
  return {
    collection,
    recordId: `${collection}:1`,
    value,
    deviceId: "aparelho",
    updatedAt: "2026-12-08T10:00:00Z",
    deletedAt: null,
    dirty: false,
    version: 1,
    baseVersion: 1,
  };
}

test("o título do registro troca o ponto digitado por vírgula", () => {
  const note = describe(entry("note", { anchorLabel: "BL 2026 · Questão 1" }));
  const glued = describe(entry("note", { title: "BL 2026·Questão 1" }));

  expect(note.title).toBe("BL 2026, Questão 1");
  expect(glued.title).toBe("BL 2026, Questão 1");
});

test("uma coleção desconhecida aparece como registro, sem a chave interna", () => {
  const item = describe(entry("setting", { href: "/questoes/1" }));

  expect(item.kind).toBe("Registro");
  expect(item.title).toBe("Registro");
  expect(item.icon).toBe("note");
});

test("o resultado da resposta vira texto neutro com ícone", () => {
  const right = describe(entry("answer", { correct: true }));
  const wrong = describe(entry("answer", { correct: false, review: true }));

  expect(right.marks).toEqual([["Correta", "correct"]]);
  expect(wrong.marks).toEqual([
    ["Incorreta", "close"],
    ["Na fila de revisão", "bookmark"],
  ]);
});
