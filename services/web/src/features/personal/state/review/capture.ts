import { type Entry, isObject, read } from "../storage";
import {
  attemptPrefix,
  attempts,
  planPrefix,
  plans,
  type ReviewAttempt,
} from "./model";

export async function recordReviewAttempt(store: IDBObjectStore, answer: Entry) {
  const answeredAt = dateOfAnswer(answer.value);
  if (answeredAt === undefined) {
    return;
  }

  const [scheduled, history] = await Promise.all([
    read(store.getAll(prefixRange(answer.owner, planPrefix))),
    read(store.getAll(prefixRange(answer.owner, attemptPrefix))),
  ]);
  const prior = attempts(history);

  for (const plan of plans(scheduled)) {
    const step = plan.steps.find(
      (candidate) => candidate.id === answer.recordId && candidate.dueAt <= answeredAt,
    );
    if (
      !step ||
      prior.some(
        (item) => item.sourceId === plan.sourceId && item.questionId === step.id,
      )
    ) {
      continue;
    }

    saveAttempt(store, answer, {
      sourceId: plan.sourceId,
      questionId: step.id,
      answeredAt,
      answer: answer.value,
    });
  }
}

function saveAttempt(store: IDBObjectStore, answer: Entry, value: ReviewAttempt) {
  store.put({
    ...answer,
    collection: "setting",
    recordId: `${attemptPrefix}${crypto.randomUUID()}`,
    value,
    version: 1,
    editId: crypto.randomUUID(),
  } satisfies Entry);
}

function prefixRange(owner: string, prefix: string) {
  return IDBKeyRange.bound(
    [owner, "setting", prefix],
    [owner, "setting", `${prefix}\uffff`],
  );
}

function dateOfAnswer(value: unknown) {
  if (!isObject(value) || typeof value.answeredAt !== "string") {
    return;
  }
  const instant = Date.parse(value.answeredAt);

  return Number.isFinite(instant) ? new Date(instant).toISOString() : undefined;
}
