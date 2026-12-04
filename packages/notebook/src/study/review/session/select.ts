import { draw, type StudyStore } from "../../shared";
import {
  type ReviewSchedule,
  type ReviewSkill,
  type ReviewStage,
  type ReviewTask,
  reviewKey,
} from "../agenda";

export type Pools = Record<ReviewSkill, Set<string>>;

export function dueStage(plan: ReviewSchedule, now: number) {
  const stage = plan.stages.findLast((item) => Date.parse(item.dueAt) <= now);

  return stage && !stage.attempt ? stage : undefined;
}

export async function selectSession(
  store: StudyStore,
  plans: ReviewSchedule[],
  pools: Pools,
  answered: Set<string>,
) {
  const now = Date.now();
  const used = new Set(answered);
  const tasks: ReviewTask[] = [];

  for (const plan of plans) {
    used.add(plan.sourceId);

    for (const stage of plan.stages) {
      if (stage.questionId) {
        used.add(stage.questionId);
      }
    }
  }

  for (const plan of plans) {
    const stage = dueStage(plan, now);

    if (!stage || !pools[plan.skill].has(plan.sourceId)) {
      continue;
    }

    const task = await assign(store, plan, stage, pools[plan.skill], used, answered);

    if (task) {
      tasks.push(task);
    }

    if (tasks.length === 3) {
      break;
    }
  }

  return tasks;
}

async function assign(
  store: StudyStore,
  plan: ReviewSchedule,
  stage: ReviewStage,
  pool: Set<string>,
  used: Set<string>,
  answered: Set<string>,
): Promise<ReviewTask | undefined> {
  if (
    !stage.questionId ||
    !stage.assignmentId ||
    !pool.has(stage.questionId) ||
    answered.has(stage.questionId)
  ) {
    const available = [...pool].filter((id) => !used.has(id));
    const id = available.length ? available[draw(available.length)] : undefined;

    if (!id) {
      return;
    }

    used.add(id);
    stage.questionId = id;
    stage.assignmentId = crypto.randomUUID();
    await store.put(reviewKey(plan.skill, plan.sourceId), plan);
  }

  return {
    skill: plan.skill,
    sourceId: plan.sourceId,
    day: stage.day,
    dueAt: stage.dueAt,
    questionId: stage.questionId,
    assignmentId: stage.assignmentId,
  };
}
