import { expect, test } from "bun:test";
import { type NotebookEntry, type ReviewDay, reviewsFor } from "../../../src";
import { attemptPrefix } from "../../../src/study/review/agenda";
import { first, stamp } from "../../support";

test("preserva a escolha da agenda para tentativas concorrentes na mesma etapa", () => {
  const sourceId = crypto.randomUUID();
  const key = `review:fracoes:${sourceId}`;
  const row = { collection: "setting", updatedAt: stamp } as const;
  const complete = (day: ReviewDay, choice: string) => ({
    day,
    dueAt: stamp,
    questionId: crypto.randomUUID(),
    assignmentId: crypto.randomUUID(),
    attempt: { choice, correct: true, answeredAt: stamp },
  });

  const pending = (day: ReviewDay) => ({
    day,
    dueAt: stamp,
    questionId: null,
    attempt: null,
  });
  const entries: NotebookEntry[] = [
    {
      ...row,
      recordId: key,
      value: {
        sourceId,
        skill: "fracoes",
        scheduledAt: stamp,
        stages: [complete(2, "A"), pending(7), pending(14)],
      },
    },
    ...[complete(2, "B"), complete(7, "C"), complete(14, "D"), complete(14, "E")].map(
      (stage) => ({
        ...row,
        recordId: attemptPrefix(key) + crypto.randomUUID(),
        value: { key, schedule: stamp, stage },
      }),
    ),
  ];

  const plan = first(reviewsFor(entries));

  expect(plan.stages.map((stage) => stage.attempt?.choice)).toEqual([
    "A",
    "C",
    undefined,
  ]);
});

test("mantém a data mais antiga das tentativas equivalentes em qualquer ordem", () => {
  const sourceId = crypto.randomUUID();
  const key = `review:fracoes:${sourceId}`;
  const row = { collection: "setting", updatedAt: stamp } as const;
  const plan = {
    ...row,
    recordId: key,
    value: {
      sourceId,
      skill: "fracoes",
      scheduledAt: stamp,
      stages: [2, 7, 14].map((day) => ({
        day,
        dueAt: stamp,
        questionId: null,
        attempt: null,
      })),
    },
  };
  const assignment = {
    day: 2,
    dueAt: stamp,
    questionId: crypto.randomUUID(),
    assignmentId: crypto.randomUUID(),
  } as const;
  const receipt = (suffix: number, answeredAt: string) => ({
    ...row,
    recordId: `${attemptPrefix(key)}00000000-0000-4000-8000-00000000000${suffix}`,
    value: {
      key,
      schedule: stamp,
      stage: {
        ...assignment,
        attempt: { choice: "A", correct: true, answeredAt },
      },
    },
  });
  const earlier = receipt(1, stamp);
  const sameTime = receipt(2, "2024-01-09T12:00:00Z");
  const later = receipt(0, "2024-01-09T12:00:01Z");

  for (const arrivals of [
    [later, sameTime, earlier],
    [earlier, sameTime, later],
  ]) {
    const stage = first(first(reviewsFor([plan, ...arrivals])).stages);

    expect(stage).toEqual(earlier.value.stage);
  }
});
