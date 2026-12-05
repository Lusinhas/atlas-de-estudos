import { expect, test } from "bun:test";
import { checkSurprise, readSurprise, writeEntry } from "../../../src";
import { Exam, studyScope } from "../support";

const scope = studyScope();

test("visita, anotação e aferição aprovada não substituem a conclusão", async () => {
  const exam = new Exam();
  scope.random(0);
  exam.connect();
  const lessonId = exam.lessonId;
  const course = exam.course;
  const items = exam.items.map(({ id }) => ({
    id,
    correct: true,
    answer: "A",
  }));
  const assessment = {
    lessonId,
    version: "v1",
    passed: true,
    total: 3,
    correct: 3,
    items,
  };

  await writeEntry({
    collection: "note",
    recordId: "luz",
    value: { text: "Física" },
  });
  await writeEntry({
    collection: "setting",
    recordId: `seen:${lessonId}`,
    value: { id: lessonId, course },
  });
  await writeEntry({
    collection: "setting",
    recordId: `mastery:${lessonId}`,
    value: { assessment },
  });
  expect(await checkSurprise(course, exam.change)).toBeNull();
  expect(exam.calls).toBeEmpty();
  await exam.complete();
  expect((await checkSurprise(course, exam.change))?.lessonId).toBe(lessonId);
});

test.each([
  ["luz", {}],
  ["luz", { href: "/aulas/quimica/luz" }],
  ["quimica--luz", {}],
  ["luz", { courseSlug: "fisica", href: "/aulas/fisica/calor" }],
  ["luz", { courseSlug: "quimica", href: "/aulas/fisica/luz" }],
  ["luz", { courseSlug: "fisica", completed: false }],
  ["luz", { courseSlug: "fisica", completedAt: "inválida" }],
] as const)(
  "ignora progresso ambíguo, conflitante ou cancelado %s %j",
  async (recordId, details) => {
    const exam = new Exam();
    exam.connect();
    scope.random(0);
    await writeEntry({
      collection: "progress",
      recordId,
      value: { completedAt: new Date().toISOString(), ...details },
    });

    expect(await checkSurprise(exam.course, exam.change)).toBeNull();
    expect(exam.calls).toBeEmpty();
  },
);

test("um identificador legado só vale para a disciplina que o catálogo confirma", async () => {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  await writeEntry({
    collection: "progress",
    recordId: exam.lessonId,
    value: { completedAt: new Date().toISOString() },
  });

  expect((await checkSurprise(exam.course, exam.change))?.lessonId).toBe(exam.lessonId);
  expect((await readSurprise(exam.course))?.lessonId).toBe(exam.lessonId);
});

test("desafio sincronizado com estrutura inválida libera a leitura", async () => {
  const exam = new Exam();
  exam.connect();
  const recordId = `surprise:${exam.course}`;
  await writeEntry({
    collection: "setting",
    recordId,
    value: { active: { id: exam.lessonId } },
  });

  expect(await readSurprise(exam.course)).toBeNull();
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(exam.calls).toBeEmpty();
});
