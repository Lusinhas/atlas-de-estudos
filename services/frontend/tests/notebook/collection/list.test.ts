import { expect, test } from "bun:test";
import { distinct } from "~/features/notebook/collection/model";
import { activity, entry, lesson } from "./fixture";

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
