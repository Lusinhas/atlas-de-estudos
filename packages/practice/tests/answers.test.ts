import { expect, test } from "bun:test";
import type { Question } from "../src/data";
import { grade, propositions, sum } from "../src/question/answer/grading";

const base: Question = {
  id: "q",
  number: 1,
  kind: "objetiva",
  difficulty: "medio",
  exam: {
    id: "exam",
    year: 2030,
    phase: "Única",
    title: "Teste",
    booklet: "Azul",
    institution: { slug: "atlas" },
  },
};
test("objective letters are compared against the answer", () => {
  const q = { ...base, answer: "B", choices: [{ letter: "B", content: [] }] };
  expect(grade(q, "b", "later")).toBe(true);
  expect(grade(q, "A", "correct")).toBe(false);
});
test("sum selection checks the complete set, regardless of order", () => {
  const values = ["01", "02", "04", "08", "16"];
  const q = {
    ...base,
    kind: "discursiva",
    answer: "19 (01 + 02 + 16).",
    statement: [
      { type: "subitems", items: values.map((label) => ({ label, blocks: [] })) },
    ],
  };
  expect(propositions(q)).toHaveLength(5);
  expect(grade(q, String(sum(["16", "02", "01"])), "later")).toBe(true);
  expect(grade(q, String(sum(["16", "02"])), "later")).toBe(false);
});
test("discursive self-assessment retains the deferred state", () => {
  const q = { ...base, kind: "discursiva", answer: "Uma justificativa." };
  expect(grade(q, "Minha resposta", "later")).toBeNull();
  expect(grade(q, "Minha resposta", "incorrect")).toBe(false);
});
