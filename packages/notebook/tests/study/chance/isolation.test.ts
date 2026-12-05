import { expect, test } from "bun:test";
import { checkSurprise, readEntry, writeEntry } from "../../../src";
import { database } from "../../../src/app/client/local/storage";
import { cycleKey } from "../../../src/study/surprise/chance";
import { Exam, studyScope } from "../support";

const scope = studyScope();

test("trocar de dono durante a aferição não grava o ciclo no outro caderno", async () => {
  const db = await database();
  const owner = await db.get("meta", "owner");
  const exam = new Exam();
  exam.connect();
  await exam.complete();
  scope.random(0);
  exam.response = async () => {
    await db.put("meta", { key: "owner", value: crypto.randomUUID() });

    return Response.json({
      lessonId: exam.lessonId,
      version: "v1",
      items: exam.items,
    });
  };

  try {
    expect(await checkSurprise(exam.course, exam.change)).toBeNull();
    expect(await readEntry("setting", cycleKey(exam.course))).toBeUndefined();
  } finally {
    if (owner) {
      await db.put("meta", owner);
    } else {
      await db.delete("meta", "owner");
    }
  }
});

test("um ciclo de outro aparelho recebido durante o sorteio é preservado", async () => {
  const exam = new Exam();
  exam.connect();
  await exam.complete();
  const remote = {
    id: crypto.randomUUID(),
    startedAt: Date.now(),
    known: [exam.lessonId, "luz"],
  };
  const key = cycleKey(exam.course);
  scope.random(0);
  exam.response = async () => {
    await writeEntry({ collection: "setting", recordId: key, value: remote });

    return Response.json({
      lessonId: exam.lessonId,
      version: "v1",
      items: exam.items,
    });
  };

  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect((await readEntry("setting", key))?.value).toEqual(remote);
});

test("recibo legado recupera o ciclo e preserva identidades sem alterar o marco novo", async () => {
  const exam = new Exam();
  exam.connect();
  await writeEntry({
    collection: "progress",
    recordId: "luz",
    value: {
      lessonId: exam.lessonId,
      courseSlug: exam.course,
      completedAt: "2020-01-01",
    },
  });
  const other = crypto.randomUUID();
  await writeEntry({
    collection: "progress",
    recordId: "antiga",
    value: {
      lessonId: other,
      courseSlug: exam.course,
      completedAt: "2020-01-02",
    },
  });
  await writeEntry({
    collection: "setting",
    recordId: `surprise-proof:${crypto.randomUUID()}`,
    value: {
      lessonId: exam.lessonId,
      course: exam.course,
      version: "v1",
      total: 3,
      correct: 3,
      passed: true,
      verifiedAt: "2022-01-01T00:00:00Z",
      items: exam.items.map(({ id }) => ({ id, correct: true, answer: "A" })),
    },
  });
  scope.random(2);

  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  await exam.complete(other, "antiga");
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
  expect(await readEntry("setting", cycleKey(exam.course))).toBeUndefined();
  await exam.complete(crypto.randomUUID(), "nova");
  expect((await checkSurprise(exam.course, exam.change))?.lessonId).toBe(exam.lessonId);
});
