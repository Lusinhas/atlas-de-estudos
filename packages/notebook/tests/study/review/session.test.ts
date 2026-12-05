import { expect, test } from "bun:test";
import {
  notebook,
  openReview,
  recordReview,
  removeEntry,
  reviewsFor,
  scheduleReview,
  writeEntry,
} from "../../../src";
import { first, intercept } from "../../support";
import { day, studyScope } from "../support";

const scope = studyScope();

test("D+2, D+7 e D+14 usam questões inéditas e a primeira resposta", async () => {
  const clock = scope.clock();
  const ids = Array.from({ length: 5 }, () => crypto.randomUUID());
  const source = first(ids);
  const answered = first(ids.slice(1));
  intercept(() => ({
    items: [{ skill: "fracoes", questions: ids.map((id) => ({ id })) }],
  }));
  await writeEntry({
    collection: "answer",
    recordId: answered,
    value: { choice: "C" },
  });

  try {
    await Promise.all([
      scheduleReview("fracoes", source),
      scheduleReview("fracoes", source),
    ]);
    clock(2 * day - 1);
    expect(await openReview()).toBeEmpty();
    const used = new Set<string>([source, answered]);

    for (const elapsed of [2, 7, 14] as const) {
      clock(elapsed * day);
      const task = first(await openReview());
      expect(task.day).toBe(elapsed);
      expect(used.has(task.questionId)).toBe(false);
      used.add(task.questionId);
      expect(await openReview()).toEqual([task]);

      const results = await Promise.allSettled([
        recordReview(task, "B", false),
        recordReview(task, "C", true),
      ]);
      expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
      expect(await openReview()).toBeEmpty();
    }

    const plan = first(reviewsFor(notebook.read()));
    expect(plan.stages.map((stage) => stage.attempt?.choice)).toEqual(["B", "B", "B"]);
  } finally {
    await removeEntry("answer", answered);
  }
});

test("a sessão mantém três itens após recarga ou outra aba", async () => {
  const clock = scope.clock();
  const ids = Array.from({ length: 10 }, () => crypto.randomUUID());
  intercept(() => ({
    items: [{ skill: "porcentagem", questions: ids.map((id) => ({ id })) }],
  }));
  await Promise.all(ids.slice(0, 4).map((id) => scheduleReview("porcentagem", id)));
  clock(14 * day);
  const [left, right] = await Promise.all([openReview(), openReview()]);
  expect(left).toHaveLength(3);
  expect(right).toEqual(left);
  expect(new Set(left.map((task) => task.questionId)).size).toBe(3);
  expect(left.every((task) => task.day === 14)).toBe(true);

  await recordReview(first(left), "D", true);
  expect(await openReview()).toHaveLength(2);
});

test("um acervo esgotado não recicla a própria questão para aferição", async () => {
  const clock = scope.clock();
  const source = crypto.randomUUID();
  intercept(() => ({
    items: [{ skill: "fracoes", questions: [{ id: source }] }],
  }));
  await scheduleReview("fracoes", source);

  clock(14 * day);
  expect(await openReview()).toBeEmpty();
  expect(
    first(reviewsFor(notebook.read())).stages.every((stage) => !stage.attempt),
  ).toBe(true);
});

test("um agendamento antigo inválido não impede a leitura dos demais", async () => {
  const source = crypto.randomUUID();
  const other = crypto.randomUUID();
  await scheduleReview("fracoes", source);
  const plan = first(reviewsFor(notebook.read()));

  await writeEntry({
    collection: "setting",
    recordId: `review:fracoes:${other}`,
    value: { ...plan, sourceId: other, skill: ["fracoes"] },
  });

  expect(reviewsFor(notebook.read())).toEqual([plan]);
});
