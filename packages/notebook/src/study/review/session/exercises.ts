import { inspectStudy, updateStudy } from "../../shared";
import {
  attemptPrefix,
  parseSchedule,
  type ReviewTask,
  reviewAttempts,
  reviewKey,
  reviewsFor,
  withReviewAttempts,
} from "../agenda";
import { sessionBatch } from "./batch";
import { reviewCatalog } from "./catalog";
import { dueStage } from "./select";

export async function openReview(signal?: AbortSignal) {
  const initial = await inspectStudy(async (store) => {
    const plans = reviewsFor(await store.rows("setting", "review"));
    const due = plans.some((plan) => dueStage(plan, Date.now()));

    return { owner: store.owner, due };
  });

  if (!initial.due) {
    return [];
  }

  const pools = await reviewCatalog(signal);

  return updateStudy(async (store) => {
    if (store.owner !== initial.owner) {
      throw new Error("O caderno ativo mudou. Reabra a revisão.");
    }

    const rows = await store.rows("setting", "review");
    const answered = new Set((await store.keys("answer")).map((key) => key[1]));

    return sessionBatch(store, reviewsFor(rows), pools, answered);
  });
}

export async function recordReview(
  task: ReviewTask,
  choice: string,
  correct: boolean | null,
) {
  if (
    !choice.trim() ||
    choice.length > 128 ||
    !(correct === null || typeof correct === "boolean")
  ) {
    throw new Error("Resposta inválida.");
  }

  const key = reviewKey(task.skill, task.sourceId);
  await updateStudy(async (store) => {
    const saved = parseSchedule(await store.get(key));
    const prefix = attemptPrefix(key);
    const receipts = reviewAttempts(await store.rows("setting", prefix));
    const plan = saved && withReviewAttempts(saved, receipts.get(key));
    const stage = plan?.stages.find((item) => item.day === task.day);

    if (
      !plan ||
      !stage?.assignmentId ||
      stage.assignmentId !== task.assignmentId ||
      stage.questionId !== task.questionId ||
      stage.dueAt !== task.dueAt ||
      Date.parse(stage.dueAt) > Date.now()
    ) {
      throw new Error("Esta questão não pertence à sessão de revisão.");
    }

    if (stage.attempt) {
      if (stage.attempt.choice === choice && stage.attempt.correct === correct) {
        return;
      }

      throw new Error("A primeira tentativa desta questão já foi registrada.");
    }

    stage.attempt = { choice, correct, answeredAt: new Date().toISOString() };
    await store.put(prefix + crypto.randomUUID(), {
      key,
      schedule: plan.scheduledAt,
      stage,
    });
    await store.put(key, plan);
  });
}
