import { expect, test } from "bun:test";
import type { Entry } from "~/features/notebook/database";
import { readAttempts } from "~/features/notebook/local";

function answer(value: Entry["value"]): Entry {
  return {
    collection: "answer",
    recordId: "q1",
    value,
    deviceId: "aparelho",
    updatedAt: "2026-12-08T00:00:00.000Z",
    deletedAt: null,
    version: 1,
    dirty: false,
  };
}

test("o caderno de erros lê o trecho, a prova e o número de cada resposta", () => {
  const [attempt] = readAttempts([
    answer({
      choice: "A",
      correct: false,
      questionTitle: "Questão 1",
      excerpt: "Qual é a razão entre vinte e dez?",
      exam: "BL 2026",
      number: 1,
    }),
  ]);

  expect(attempt).toMatchObject({
    title: "Questão 1",
    excerpt: "Qual é a razão entre vinte e dez?",
    exam: "BL 2026",
    number: "1",
  });
});

test("respostas antigas ou malformadas ficam sem trecho, prova e número", () => {
  const [attempt] = readAttempts([
    answer({
      choice: "B",
      correct: true,
      excerpt: " ",
      exam: { name: "BL" },
      number: null,
    }),
  ]);

  expect(attempt.excerpt).toBeUndefined();
  expect(attempt.exam).toBeUndefined();
  expect(attempt.number).toBeUndefined();
  expect(attempt.title).toBe("Questão");
});
