import { type Entry, isObject } from "../storage";

export const planPrefix = "atlas-review:plan:";
export const attemptPrefix = "atlas-review:attempt:";

export type Question = { id: string; number: number; year: number; board: string };
export type Step = Question & { dueAt: string };
export type ReviewPlan = {
  sourceId: string;
  title: string;
  skill: string;
  steps: Step[];
};

export type ReviewAttempt = {
  sourceId: string;
  questionId: string;
  answeredAt: string;
  answer: unknown;
};

export function plans(entries: Entry[]) {
  return entries.flatMap((entry) => {
    const plan =
      entry.collection === "setting" && entry.recordId.startsWith(planPrefix)
        ? planValue(entry.value)
        : undefined;

    return plan ? [{ ...plan, owner: entry.owner }] : [];
  });
}

export function planValue(input: unknown): ReviewPlan | undefined {
  if (
    !isObject(input) ||
    typeof input.sourceId !== "string" ||
    typeof input.skill !== "string" ||
    typeof input.title !== "string" ||
    !Array.isArray(input.steps) ||
    !input.steps.length ||
    input.steps.length > 3 ||
    !input.steps.every(isStep)
  ) {
    return;
  }

  return {
    sourceId: input.sourceId,
    title: input.title,
    skill: input.skill,
    steps: input.steps,
  };
}

export function attempts(entries: Entry[]) {
  return entries
    .flatMap((entry) => {
      if (
        entry.collection !== "setting" ||
        !entry.recordId.startsWith(attemptPrefix) ||
        !isObject(entry.value)
      ) {
        return [];
      }
      const { value } = entry;

      if (
        typeof value.sourceId !== "string" ||
        typeof value.questionId !== "string" ||
        typeof value.answeredAt !== "string"
      ) {
        return [];
      }

      return [
        {
          sourceId: value.sourceId,
          questionId: value.questionId,
          answeredAt: value.answeredAt,
          answer: value.answer,
        },
      ];
    })
    .sort((left, right) => left.answeredAt.localeCompare(right.answeredAt));
}

function isStep(input: unknown): input is Step {
  return (
    isObject(input) &&
    typeof input.id === "string" &&
    typeof input.dueAt === "string" &&
    Number.isFinite(Date.parse(input.dueAt)) &&
    typeof input.number === "number" &&
    typeof input.year === "number" &&
    typeof input.board === "string"
  );
}
