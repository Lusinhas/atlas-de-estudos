import { expect, test } from "bun:test";

import { findQuestion } from "../../src/pages/practice/concordance/mapping";
import { bookletMap } from "../../src/pages/practice/concordance/registry";
import { detail, record } from "./index";

test("the second page resolves every printed position to the canonical question", async () => {
  const map = await bookletMap(detail);
  expect(map).toEqual(record);

  for (const [version, numbers] of Object.entries(record.versions)) {
    for (const [index, number] of numbers.entries()) {
      expect(findQuestion(record, version, index + 1)).toEqual({
        number,
        id: record.questions[number - 1] ?? "",
      });
    }
  }

  expect(findQuestion(record, record.canonical, 1)?.id).toBe(record.questions[0]);

  for (const invalid of [0, -1, 1.5, record.questions.length + 1, Number.NaN]) {
    expect(findQuestion(record, record.canonical, invalid)).toBeUndefined();
  }

  expect(findQuestion(record, "desconhecido", 1)).toBeUndefined();
});

test("maps require the exact exam, board, phase, count and visible question IDs", async () => {
  const { exam, questions } = detail;
  const institution = { ...exam.institution, slug: "outra" };

  for (const changed of [{ id: "sem-mapa" }, { institution }, { phase: "2ª fase" }]) {
    expect(
      await bookletMap({ ...detail, exam: { ...exam, ...changed } }),
    ).toBeUndefined();
  }

  for (const diff of [
    { total: questions.total - 1 },
    { items: questions.items.map((item) => ({ ...item, id: "questao-alterada" })) },
  ]) {
    const stale = { ...detail, questions: { ...questions, ...diff } };
    expect(await bookletMap(stale)).toBeUndefined();
  }
});

test("a Fuvest map cannot be attached to an exam served as Unicamp", async () => {
  const institution = { ...detail.exam.institution, slug: "unicamp" };
  const exam = { ...detail.exam, institution };

  expect(await bookletMap({ ...detail, exam })).toBeUndefined();
});
