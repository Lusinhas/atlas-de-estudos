import { expect, test } from "bun:test";
import { describe } from "~/features/notebook/collection/model";
import { activity, entry, lesson } from "./fixture";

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

test("a aula concluída no leitor diz Aula concluída", () => {
  const item = describe(lesson("Unidades do desenho"));

  expect([item.kind, item.icon]).toEqual(["Aula concluída", "done"]);
  expect(item.label).toBe("Aulas e atividades");
});

test("cada atividade concluída no treino diz o que foi feito", () => {
  const labels = ["lesson", "exercise", "question", "essay"].map((kind) => {
    const item = describe(activity("Unidades do desenho", kind));

    return [item.kind, item.icon];
  });

  expect(labels).toEqual([
    ["Aula concluída", "done"],
    ["Exercício concluído", "done"],
    ["Questão respondida", "question"],
    ["Redação concluída", "essay"],
  ]);
});

test("uma atividade do treino sem tipo conhecido diz Atividade concluída", () => {
  const legacy = describe(activity("Questão 3"));
  const unknown = describe(activity("Questão 3", "simulado"));
  const inherited = describe(activity("Questão 3", "toString"));

  expect([legacy.kind, legacy.icon]).toEqual(["Atividade concluída", "track"]);
  expect([unknown.kind, unknown.icon]).toEqual(["Atividade concluída", "track"]);
  expect([inherited.kind, inherited.icon]).toEqual(["Atividade concluída", "track"]);
});
