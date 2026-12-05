import { expect, test } from "bun:test";
import {
  checkSurprise,
  chooseSurprise,
  gradeSurprise,
  loadSurprise,
  notebook,
  readEntry,
  readSurprise,
  removeEntry,
  surpriseFor,
  writeEntry,
} from "../../../src";
import { intercept } from "../../support";
import { Exam, studyScope } from "../support";

const scope = studyScope();

test("desmarcar a aula invalida a retomada, a escolha e a correção", async () => {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  await exam.complete();
  const active = await checkSurprise(exam.course, exam.change);

  if (!active) {
    throw new Error("Treino ausente.");
  }

  await removeEntry("progress", "luz");
  expect(await readSurprise(exam.course)).toBeNull();
  expect(surpriseFor(notebook.read(), exam.course)).toBeNull();
  await expect(loadSurprise(exam.course, active.id)).rejects.toThrow("conclusão");
  await expect(
    chooseSurprise(exam.course, active.id, "v1", "1", "A", null),
  ).rejects.toThrow("conclusão");
  await expect(
    gradeSurprise(exam.course, active.id, exam.submission()),
  ).rejects.toThrow("conclusão");
  expect(exam.calls).toHaveLength(2);

  await writeEntry({
    collection: "progress",
    recordId: "luz",
    value: {
      courseSlug: exam.course,
      lessonId: exam.lessonId,
      completedAt: "2026-01-12T12:30:00Z",
    },
  });
  expect(await readSurprise(exam.course)).toBeNull();
});

test("uma conclusão retirada durante o sorteio não cria um desafio", async () => {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  await exam.complete();
  exam.response = async () => {
    await removeEntry("progress", "luz");

    return Response.json({
      lessonId: exam.lessonId,
      version: "v1",
      items: exam.items,
    });
  };

  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(await readSurprise(exam.course)).toBeNull();
});

test("uma conclusão retirada durante a correção não gera recibo", async () => {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  await exam.complete();
  const active = await checkSurprise(exam.course, exam.change);

  if (!active) {
    throw new Error("Treino ausente.");
  }

  for (const { id } of exam.items) {
    await chooseSurprise(exam.course, active.id, "v1", id, "A", null);
  }

  intercept(async () => {
    await removeEntry("progress", "luz");
    const items = exam.items.map(({ id }) => ({
      id,
      correct: true,
      answer: "A",
    }));

    return {
      lessonId: exam.lessonId,
      version: "v1",
      total: 3,
      correct: 3,
      passed: true,
      items,
    };
  });

  await expect(
    gradeSurprise(exam.course, active.id, exam.submission()),
  ).rejects.toThrow("conclusão");
  expect(await readEntry("setting", `surprise-proof:${active.id}`)).toBeUndefined();
});
