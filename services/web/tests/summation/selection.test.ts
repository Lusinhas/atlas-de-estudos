import { expect, test } from "bun:test";

import { saveAttempt } from "../../src/pages/practice/attempt/result";
import { grade, guideFor, scoreOf } from "../../src/pages/practice/grading";
import { summation } from "../../src/pages/practice/summation";
import {
  included,
  normalized,
  selectedSum,
  toggle,
} from "../../src/pages/practice/summation/selection";
import { codes, question } from "./index";

test("reconhece o formato declarado e conserva o excerto antes do comando", () => {
  const sum = summation(question);
  expect(sum?.lead).toEqual(question.statement.slice(0, -1));
  expect(sum?.codes).toEqual(codes);
  expect(sum?.key).toBe("03");
  expect(summation({ ...question, metadata: {} })?.key).toBe("03");
  expect(summation({ ...question, metadata: {}, answer: "3" })).toBeUndefined();
  expect(summation({ ...question, kind: "redacao" })).toBeUndefined();
});

test("desmarcar recalcula a soma e o número salvo recompõe cada proposição", () => {
  const initial = toggle("", codes, "01");
  const both = toggle(initial, codes, "04");
  expect(initial).toBe("01");
  expect(both).toBe("05");
  expect(included(both, codes)).toEqual(["01", "04"]);
  expect(toggle(both, codes, "01")).toBe("04");
  expect(toggle(initial, codes, "01")).toBe("");
  expect(normalized("3", codes)).toBe("03");
  expect(normalized("32", codes)).toBe("");
  expect(normalized("resposta livre", codes)).toBe("");
});

test("só corrige uma chave coerente e respeita anulação e contestação", () => {
  const guide = guideFor(question, summation(question)?.key);
  expect(scoreOf(grade(guide, "03"))).toBe(true);
  expect(scoreOf(grade(guide, "01"))).toBe(false);

  for (const change of [
    { answer: "04 (01 + 02)." },
    { answer: "03 (01 + 01 + 01)." },
    { metadata: { ...question.metadata, correctAssertionCodes: ["04"] } },
    { metadata: { ...question.metadata, keyDisputed: true } },
    { metadata: { ...question.metadata, annulled: true } },
  ]) {
    const item = { ...question, ...change };
    expect(scoreOf(grade(guideFor(item, summation(item)?.key), "03"))).toBeNull();
  }
});

test("só habilita o envio enquanto houver uma proposição efetivamente marcada", () => {
  const first = toggle("", codes, "04");
  const cleared = toggle(first, codes, "04");
  const again = toggle(cleared, codes, "02");

  expect(
    [first, cleared, again].map((value) => Boolean(selectedSum(value, codes))),
  ).toEqual([true, false, true]);
  expect(selectedSum("00", codes)).toBe("");
  expect(selectedSum("0", codes)).toBe("");
  expect(selectedSum("32", codes)).toBe("");
  expect(selectedSum("2", codes)).toBe("02");
});

test("recusa a confirmação vazia antes de acessar o rascunho persistido", async () => {
  const sum = summation(question);

  if (!sum) {
    throw new Error("A questão precisa ser de somatória.");
  }

  for (const selected of ["", "00", "0", "32"]) {
    const attempt = {
      question,
      sum,
      selected,
      title: "Questão de somatória",
      answer: "Anotação salva",
      marked: false,
      rating: "",
    };

    await expect(saveAttempt(attempt)).rejects.toThrow(
      "Selecione ao menos uma proposição",
    );
  }
});
