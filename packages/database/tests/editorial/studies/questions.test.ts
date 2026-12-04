import { expect, test } from "bun:test";
import { studyDocument } from "../../../src";

const document = { examples: [], unit: null, concept: null, guided: null };
const example = {
  sourceKey: "prova-a-q1",
  focus: "Identifique o ângulo de incidência.",
};

test("lê estudos anteriores ou complementados por questões do banco", () => {
  expect(studyDocument.parse(document).bankExamples).toBeUndefined();
  const updated = { ...document, bankExamples: [example], bankExamplesRevised: true };
  const result = studyDocument.parse(updated);

  expect(result.bankExamples).toEqual([example]);
  expect(result.bankExamplesRevised).toBe(true);
});

test("rejeita chaves repetidas, metadados públicos e focos vazios", () => {
  for (const bankExamples of [
    [example, example],
    [{ ...example, questionId: crypto.randomUUID() }],
    [{ ...example, sourceKey: " " }],
    [{ ...example, focus: " " }],
  ]) {
    expect(studyDocument.safeParse({ ...document, bankExamples }).success).toBe(false);
  }

  expect(
    studyDocument.safeParse({ ...document, bankExamplesRevised: "true" }).success,
  ).toBe(false);
});

test("o arquivo editável do exemplo não incorpora os vínculos projetados da leitura", () => {
  const stored = {
    sourceId: "origem",
    prompt: "Explique o período.",
    method: "Compare as órbitas.",
    steps: [],
    answer: "O período se mantém.",
  };
  const publicFields = {
    questionId: "80000000-0000-4000-8000-000000000001",
    sourceUrl: "https://example.org/prova.pdf#page=15",
  };
  const original = studyDocument.parse({ ...document, examples: [stored] });
  const fromReader = { ...document, examples: [{ ...stored, ...publicFields }] };

  expect(studyDocument.parse(fromReader)).toEqual(original);
  expect(original.adaptations).toBeUndefined();

  const focused = { ...stored, focus: "Período de duas órbitas." };
  const revised = studyDocument.parse({
    ...document,
    examples: [stored],
    adaptations: [focused],
  });

  expect(revised.examples).toEqual(original.examples);
  expect(revised.adaptations?.[0]?.focus).toBe(focused.focus);
  expect(
    studyDocument.parse({ ...document, examples: [focused] }).examples[0]?.focus,
  ).toBe(focused.focus);
});
