import { expect, test } from "bun:test";
import { summary } from "~/features/reader/trail";
import { list, trail } from "./fixture";

test("o resumo tira a contagem e a porcentagem das etapas concluídas", () => {
  expect(summary(list({ sections: { done: 2, total: 4 } }))).toEqual({
    done: 0,
    total: 4,
    value: 0,
  });
  expect(summary(list({ complete: true }))).toEqual({
    done: 2,
    total: 4,
    value: 0.5,
  });
  expect(summary(list({ complete: true, approved: true })).value).toBe(1);
});

test("a trilha mostra o número de etapas e a porcentagem da mesma medida", () => {
  const html = trail({ complete: true });

  expect(html).toContain('<span class="arrive">2 de 4 etapas concluídas</span>');
  expect(html).toContain('<span class="arrive">50%</span>');
});

test("a verificação em andamento mostra quantas questões já foram respondidas", () => {
  const practice = list({ answers: { done: 1, total: 3 } })[2];

  expect(practice.status).toEqual(["Em andamento", "1 de 3 respondidas"]);
  expect(practice.value).toBeCloseTo(1 / 3);
  expect(list({ approved: true })[2].status).toEqual(["Verificação aprovada"]);
});

test("sem verificação publicada, os exercícios viram prática", () => {
  expect(list({ missing: true })[2]).toMatchObject({
    state: "open",
    status: ["Prática"],
  });
  expect(list({ missing: true, complete: true })[2].state).toBe("done");
});
