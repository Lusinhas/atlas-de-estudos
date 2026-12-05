import { expect, test } from "bun:test";
import { checkSurprise, readEntry, readSurprise, writeEntry } from "../../../src";
import { Exam, studyScope } from "../support";

const scope = studyScope();

test("reler, esperar e trocar o modo da mesma aula nunca sorteiam", async () => {
  const exam = new Exam();
  exam.connect();
  await exam.complete();
  const time = scope.clock();
  const random = scope.random(0);
  const same = { fromLessonId: exam.lessonId, toLessonId: exam.lessonId };

  for (const elapsed of [0, 30_000, 60 * 60_000]) {
    time(elapsed);
    expect(await readSurprise(exam.course)).toBeNull();
    expect(await checkSurprise(exam.course, same)).toBeNull();
  }

  expect(exam.calls).toBeEmpty();
  expect(random).not.toHaveBeenCalled();
  expect(await readEntry("setting", `surprise:${exam.course}`)).toBeUndefined();
});

test("entrar ou sair de uma página sem aula não habilita o sorteio", async () => {
  const exam = new Exam();
  exam.connect();
  await exam.complete();
  const random = scope.random(0);
  const transitions = [
    { fromLessonId: "", toLessonId: exam.lessonId },
    { fromLessonId: exam.lessonId, toLessonId: "biblioteca" },
    { fromLessonId: exam.lessonId.toUpperCase(), toLessonId: exam.lessonId },
  ];

  for (const change of transitions) {
    expect(await checkSurprise(exam.course, change)).toBeNull();
  }

  expect(exam.calls).toBeEmpty();
  expect(random).not.toHaveBeenCalled();
});

test("uma troca real independe dos relógios antigos; a retomada não sorteia", async () => {
  const exam = new Exam();
  exam.connect();
  await exam.complete();
  await writeEntry({
    collection: "setting",
    recordId: `surprise:${exam.course}`,
    value: {
      nextStudy: Date.now() + 60_000,
      nextNavigation: Date.now() + 60_000,
    },
  });
  scope.random(0);

  const active = await checkSurprise(exam.course, exam.change);
  expect(active?.lessonId).toBe(exam.lessonId);
  const calls = exam.calls.length;
  const same = { fromLessonId: exam.other, toLessonId: exam.other };

  expect(await readSurprise(exam.course)).toEqual(active);
  expect(await checkSurprise(exam.course, same)).toEqual(active);
  expect(exam.calls).toHaveLength(calls);
});
