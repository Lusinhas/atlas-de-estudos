import { expect, test } from "bun:test";
import { confirms, purges, summary } from "~/features/editor/purge";
import { resources } from "~/features/editor/session";

test("cada coleção do editor explica a exclusão em massa", () => {
  expect(Object.keys(purges).sort()).toEqual(Object.keys(resources).sort());
});

test("a confirmação aceita o nome da coleção sem acento nem maiúsculas", () => {
  expect(confirms(" Questoes ", purges.questoes.many)).toBe(true);
  expect(confirms("questões", purges.questoes.many)).toBe(true);
  expect(confirms("questão", purges.questoes.many)).toBe(false);
  expect(confirms("", purges.aulas.many)).toBe(false);
});

test("o resumo conta os registros no singular e no plural", () => {
  expect(summary(purges.aulas, 1)).toStartWith("Isso exclui 1 aula do acervo.");
  expect(summary(purges.aulas, 1869)).toStartWith(
    "Isso exclui 1.869 aulas do acervo. Saem junto",
  );
  expect(summary(purges.arquivos, 2)).toEndWith("ficam sem elas.");
});
