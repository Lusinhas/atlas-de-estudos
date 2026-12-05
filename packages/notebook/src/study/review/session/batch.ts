import { object, type StudyStore } from "../../shared";
import type { ReviewSchedule, ReviewTask } from "../agenda";
import { dueStage, type Pools, selectSession } from "./select";

const key = "review-session";

export async function sessionBatch(
  store: StudyStore,
  plans: ReviewSchedule[],
  pools: Pools,
  answered: Set<string>,
): Promise<ReviewTask[]> {
  const saved = object(await store.get(key));
  const now = Date.now();

  if (
    typeof saved.expiresAt === "number" &&
    saved.expiresAt > now &&
    Array.isArray(saved.ids)
  ) {
    return plans
      .flatMap((plan) => {
        const stage = dueStage(plan, now);

        if (
          !stage?.assignmentId ||
          !stage.questionId ||
          !pools[plan.skill].has(stage.questionId) ||
          answered.has(stage.questionId) ||
          !(saved.ids as unknown[]).includes(stage.assignmentId)
        ) {
          return [];
        }

        return [
          {
            skill: plan.skill,
            sourceId: plan.sourceId,
            day: stage.day,
            dueAt: stage.dueAt,
            assignmentId: stage.assignmentId,
            questionId: stage.questionId,
          },
        ];
      })
      .slice(0, 3);
  }

  const tasks = await selectSession(store, plans, pools, answered);

  if (tasks.length) {
    await store.put(key, {
      expiresAt: now + 30 * 60_000,
      ids: tasks.map((task) => task.assignmentId),
    });
  }

  return tasks;
}
