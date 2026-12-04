import { expect, test } from "bun:test";

import { grade, guideFor, scoreOf, verdictFor } from "../../src/pages/practice/grading";
import { choices } from "./index";

test("a verified transcription keeps a disputed official key without scoring", () => {
  const metadata = { transcription: { status: "verified", keyDisputed: true } };
  const guide = guideFor({ choices, answer: "B", metadata });

  expect(guide).toEqual({ condition: "disputed", letters: ["B"] });

  for (const choice of ["B", "D"]) {
    const result = grade(guide, choice);

    expect(result.outcome).toBe("recorded");
    expect(scoreOf(result)).toBeNull();
    expect(verdictFor(choice, result)).toBeUndefined();
  }

  for (const transcription of [null, true, { status: "pending", keyDisputed: true }]) {
    expect(
      guideFor({ choices, answer: "B", metadata: { transcription } }).condition,
    ).toBe("graded");
  }
});

test("one correct key marks the published alternative and the submitted radio", () => {
  const key = guideFor({ choices, answer: "E", metadata: {} });
  const result = grade(key, "a");

  expect(scoreOf(result)).toBe(false);
  expect(verdictFor("A", result)).toBe("incorrect");
  expect(verdictFor("E", result)).toBe("correct");
  expect(verdictFor("B", result)).toBeUndefined();
  expect(scoreOf(grade(key, "e"))).toBe(true);
  expect(verdictFor("E")).toBeUndefined();
});

test("multiple accepted letters respect both notations used in the archive", () => {
  for (const answer of ["A/D", "A ou D"]) {
    const key = guideFor({ choices, answer, metadata: {} });

    expect(key.letters).toEqual(["A", "D"]);
    expect(scoreOf(grade(key, "A"))).toBe(true);
    expect(scoreOf(grade(key, "D"))).toBe(true);
    expect(scoreOf(grade(key, "C"))).toBe(false);
  }
});

test("unscored editions and unavailable keys remain recorded without a false error", () => {
  for (const entry of [
    { answer: "Anulada", metadata: {} },
    { answer: null, metadata: {} },
    { answer: "Z", metadata: {} },
    { answer: "A", metadata: { keyDisputed: true } },
    { answer: "A", metadata: { answerSource: "editorial" } },
  ]) {
    const result = grade(guideFor({ choices, ...entry }), "B");

    expect(scoreOf(result)).toBeNull();
    expect(verdictFor("A", result)).toBeUndefined();
    expect(verdictFor("B", result)).toBeUndefined();
  }
});
