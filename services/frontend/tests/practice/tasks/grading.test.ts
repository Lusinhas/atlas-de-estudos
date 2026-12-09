import { expect, test } from "bun:test";
import {
  acceptedLetters,
  answerKey,
  grade,
  propositions,
  sum,
} from "~/features/questions/answer/grading";
import { base } from "./fixture";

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
  expect(answerKey(q)?.label).toBe("19 (01 + 02 + 16).");
  expect(grade(q, String(sum(["16", "02", "01"])), "later")).toBe(true);
  expect(grade(q, String(sum(["16", "02"])), "later")).toBe(false);
});

test("discursive self-assessment retains the deferred state", () => {
  const q = { ...base, kind: "discursiva", answer: "Uma justificativa." };

  expect(grade(q, "Minha resposta", "later")).toBeNull();
  expect(grade(q, "Minha resposta", "incorrect")).toBe(false);
});

test("both letters of a compound answer are accepted", () => {
  const choices = ["A", "B", "D"].map((letter) => ({ letter, content: [] }));
  const q = { ...base, choices, answer: "D/A" };

  expect(acceptedLetters(q)).toEqual(["D", "A"]);
  expect(grade(q, "A", "later")).toBe(true);
  expect(grade(q, "D", "later")).toBe(true);
  expect(grade(q, "B", "later")).toBe(false);
  expect(grade({ ...q, answer: "D/E" }, "D", "later")).toBeNull();
});
