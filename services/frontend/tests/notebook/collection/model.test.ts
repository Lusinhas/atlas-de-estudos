import { expect, test } from "bun:test";
import { describe, distinct } from "~/features/notebook/collection/model";
import type { Entry } from "~/features/notebook/database";

function entry(
  collection: string,
  value: Entry["value"],
  recordId = `${collection}:1`,
): Entry {
  return {
    collection,
    recordId,
    value,
    deviceId: "aparelho",
    updatedAt: "2026-12-08T10:00:00Z",
    deletedAt: null,
    dirty: false,
    version: 1,
    baseVersion: 1,
  };
}

function lesson(title: string) {
  const value = { lessonId: "unidades", completed: true, title };

  return entry("progress", value, "lesson:unidades");
}

function activity(title: string, kind?: string, id = "item") {
  const value = { trainingId: id, completed: true, title, activity: kind };

  return entry("progress", value, `training:${id}`);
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

test("a lista junta à aula concluída as atividades do treino da mesma aula", () => {
  const read = lesson("Unidades do desenho");
  const ticked = activity("unidades do desenho", undefined, "ler");
  const practiced = activity("Unidades do desenho", "exercise", "praticar");
  const answered = activity("Unidades do desenho", "question", "questao");
  const items = distinct([read, ticked, practiced, answered]);

  expect(items.map((item) => item.entry.recordId)).toEqual([
    "lesson:unidades",
    "training:questao",
  ]);
  expect(items[0].twins).toEqual([ticked, practiced]);
  expect(items[1].kind).toBe("Questão respondida");
});

test("a lista deixa de fora os apagados e os ajustes e começa pelo mais recente", () => {
  const older = entry("note", { title: "Antiga" }, "note:a");
  const newer = { ...entry("note", { title: "Nova" }, "note:b") };
  const removed = { ...entry("note", { title: "Apagada" }, "note:c") };
  const setting = entry("setting", { reason: "calculo" });
  newer.updatedAt = "2026-12-09T10:00:00Z";
  removed.deletedAt = "2026-12-09T11:00:00Z";

  const titles = distinct([older, removed, setting, newer]).map((item) => item.title);

  expect(titles).toEqual(["Nova", "Antiga"]);
});
