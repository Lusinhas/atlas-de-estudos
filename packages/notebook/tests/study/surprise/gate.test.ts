import { expect, test } from "bun:test";
import { checkSurprise, readSurprise } from "../../../src";
import { draw } from "../../../src/study/shared";
import { Exam, studyScope } from "../support";

const scope = studyScope();

test("a chance depende de uma troca entre aulas e de uma conclusão real", async () => {
  const exam = new Exam();
  const random = scope.random(2);
  exam.connect();
  await exam.complete();

  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(await readSurprise(exam.course)).toBeNull();
  expect(exam.calls).toBeEmpty();
  expect(random.mock.calls).toHaveLength(1);

  random.mockRestore();
  scope.random(0);
  const active = await checkSurprise(exam.course, {
    fromLessonId: exam.other,
    toLessonId: exam.lessonId,
  });

  expect(active?.lessonId).toBe(exam.lessonId);
  expect(exam.calls).toEqual(["/api/surprise-training/fisica", exam.endpoint]);
  expect(await checkSurprise(exam.course, exam.change)).toEqual(active);
  expect(await readSurprise("quimica")).toBeNull();
  expect(exam.calls).toHaveLength(2);
});

test("sem aula concluída ou sem aferição válida a disciplina continua aberta", async () => {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  scope.clock();
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(exam.calls).toBeEmpty();

  await exam.complete();
  exam.available = false;
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(await readSurprise(exam.course)).toBeNull();
});

test("o sorteio rejeita a sobra do intervalo e usa todos os índices", () => {
  const random = scope.random(0xffffffff, 2, 0);
  expect(draw(3)).toBe(2);
  expect(draw(3)).toBe(0);
  expect(random.mock.calls).toHaveLength(3);
  expect(() => draw(0)).toThrow();
});
