import { expect, test } from "bun:test";
import { answerKey, grade } from "~/features/questions/answer/grading";
import { base } from "./fixture";

test("annulled and disputed questions can be recorded without grading", () => {
  const choices = [{ letter: "A", content: [] }];
  const q = { ...base, choices, answer: "A" };
  const flags = [
    { annulled: 1 },
    { keyDisputed: true },
    { transcription: { keyDisputed: 1 } },
  ];

  for (const metadata of flags) {
    expect(grade({ ...q, metadata }, "A", "later")).toBeNull();
  }

  expect(grade({ ...q, answer: "Anulada" }, "A", "later")).toBeNull();
});

test("sum answer keys display every accepted assertion and the total", () => {
  const codes = ["01", "02", "16"];
  const q = {
    ...base,
    statement: [
      { type: "subitems", items: codes.map((label) => ({ label, blocks: [] })) },
    ],
    metadata: { transcription: { correctAssertionCodes: codes } },
  };

  expect(answerKey(q)).toEqual({ terms: "01 + 02 + 16", label: "19", total: 19 });
  expect(grade(q, "19", "later")).toBe(true);
  expect(grade(q, "03", "later")).toBe(false);

  const revised = {
    ...q,
    metadata: { transcription: { correctAssertionCodes: codes, officialAnswer: "03" } },
  };

  expect(answerKey(revised)).toEqual({ label: "03", total: 3 });
  expect(grade(revised, "03", "later")).toBe(true);
  expect(grade(revised, "19", "later")).toBe(false);
});
