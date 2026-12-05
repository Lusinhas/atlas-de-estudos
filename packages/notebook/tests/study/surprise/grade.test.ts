import { expect, test } from "bun:test";
import {
  checkSurprise,
  chooseSurprise,
  gradeSurprise,
  loadSurprise,
  readEntry,
  readSurprise,
} from "../../../src";
import { Exam, studyScope } from "../support";

const scope = studyScope();

test("duas abas retomam o desafio até a aprovação no servidor", async () => {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  const clock = scope.clock();
  await exam.complete();
  const [a, b] = await Promise.all([
    checkSurprise(exam.course, exam.change),
    checkSurprise(exam.course, exam.change),
  ]);
  const active = a ?? b;

  if (!active) {
    throw new Error("Desafio não aberto.");
  }

  expect(exam.calls).toHaveLength(2);
  const id = active.id;
  await Promise.all([
    chooseSurprise(exam.course, id, "v1", "1", "A", null),
    chooseSurprise(exam.course, id, "v1", "2", "B", null),
  ]);
  await expect(chooseSurprise(exam.course, id, "v1", "2", "A", null)).rejects.toThrow(
    "aba",
  );
  expect((await readSurprise(exam.course))?.answers).toEqual({
    "1": "A",
    "2": "B",
  });

  await expect(gradeSurprise(exam.course, id, exam.submission())).rejects.toThrow(
    "salvas",
  );
  await chooseSurprise(exam.course, id, "v1", "2", "A", "B");
  await chooseSurprise(exam.course, id, "v1", "3", "A", null);

  const failed = await gradeSurprise(exam.course, id, exam.submission());
  expect(failed.passed).toBe(false);
  expect((await readSurprise(exam.course))?.id).toBe(id);
  exam.passed = true;
  exam.alternate = true;
  await expect(gradeSurprise(exam.course, id, exam.submission())).rejects.toThrow(
    "correção",
  );
  expect((await readSurprise(exam.course))?.id).toBe(id);

  exam.alternate = false;
  expect((await gradeSurprise(exam.course, id, exam.submission())).passed).toBe(true);
  expect((await readEntry("setting", `surprise-proof:${id}`))?.value).toMatchObject({
    lessonId: exam.lessonId,
    passed: true,
    correct: 3,
  });
  expect(await readSurprise(exam.course)).toBeNull();
  clock(19 * 60_000);
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  clock(20 * 60_000);
  const next = await checkSurprise(exam.course, exam.change);
  expect(next?.id).toBeString();
  expect(next?.id).not.toBe(id);
});

test("atualiza escolhas e libera o curso se a aferição for retirada", async () => {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  await exam.complete();
  const active = await checkSurprise(exam.course, exam.change);

  if (!active) {
    throw new Error("Desafio ausente.");
  }

  await chooseSurprise(exam.course, active.id, exam.version, "1", "A", null);

  exam.version = "v2";
  expect((await loadSurprise(exam.course, active.id))?.version).toBe("v2");
  expect((await readSurprise(exam.course))?.answers).toEqual({});
  exam.available = false;
  expect(await loadSurprise(exam.course, active.id)).toBeNull();
  expect(await readSurprise(exam.course)).toBeNull();
});
