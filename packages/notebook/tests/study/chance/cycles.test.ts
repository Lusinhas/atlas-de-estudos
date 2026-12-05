import { expect, test } from "bun:test";
import { checkSurprise, readEntry, removeEntry, writeEntry } from "../../../src";
import { cycleKey } from "../../../src/study/surprise/chance";
import { Exam, studyScope } from "../support";

const scope = studyScope();

async function five(exam: Exam) {
  await exam.complete();

  for (let i = 1; i < 5; i++) {
    await exam.complete(crypto.randomUUID(), `extra-${i}`);
  }
}

test("só materializar o treino inicia um novo ciclo de probabilidade", async () => {
  const exam = new Exam();
  exam.connect();
  await five(exam);
  const key = cycleKey(exam.course);
  scope.random(6, 5, 5, 5, 2, 2, 2);
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(await readEntry("setting", key)).toBeUndefined();

  exam.available = false;
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(await readEntry("setting", key)).toBeUndefined();

  exam.available = true;
  exam.response = () => {
    throw new Error("Aferição offline.");
  };

  await expect(checkSurprise(exam.course, exam.change)).rejects.toThrow();
  expect(await readEntry("setting", key)).toBeUndefined();

  exam.response = undefined;
  expect((await checkSurprise(exam.course, exam.change))?.lessonId).toBe(exam.lessonId);
  const installed = await readEntry("setting", key);
  expect(installed?.value).toMatchObject({
    known: expect.arrayContaining(["luz"]),
  });

  await removeEntry("setting", `surprise:${exam.course}`);
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  await removeEntry("progress", "luz");
  await exam.complete();
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(await readEntry("setting", key)).toEqual(installed);

  await exam.complete(crypto.randomUUID(), "nova");
  expect((await checkSurprise(exam.course, exam.change))?.lessonId).toBe(exam.lessonId);
});

test.each([
  [15, 15, true],
  [16, 16, false],
  [1, 1, true],
  [1, 2, false],
] as const)(
  "o sorteio real com %i aulas e amostra %i abre: %s",
  async (count, sample, expected) => {
    const exam = new Exam();
    await exam.complete();
    exam.connect();

    for (let i = 1; i < count; i++) {
      await exam.complete(crypto.randomUUID(), `aula-${i}`);
    }

    scope.random(sample);
    expect(Boolean(await checkSurprise(exam.course, exam.change))).toBe(expected);
  },
);

test("um curso não herda bônus de outra disciplina, mesmo em registros legados", async () => {
  const exam = new Exam();
  exam.connect();
  await exam.complete();
  scope.random(2);

  for (let i = 0; i < 5; i++) {
    await writeEntry({
      collection: "progress",
      recordId: crypto.randomUUID(),
      value: { completedAt: new Date().toISOString() },
    });
    await writeEntry({
      collection: "progress",
      recordId: `quimica--${i}`,
      value: { completedAt: new Date().toISOString(), courseSlug: "quimica" },
    });
  }

  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(await readEntry("setting", cycleKey(exam.course))).toBeUndefined();
});
