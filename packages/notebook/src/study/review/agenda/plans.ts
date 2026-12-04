import type { NotebookEntry } from "../../../local";
import { identifier, object, updateStudy } from "../../shared";
import type { ReviewDay, ReviewSchedule, ReviewSkill } from "./types";

const days: readonly ReviewDay[] = [2, 7, 14];

export function reviewKey(skill: ReviewSkill, id: string) {
  if (!identifier(id) || (skill !== "fracoes" && skill !== "porcentagem")) {
    throw new Error("Questão ou habilidade inválida para revisão.");
  }

  return `review:${skill}:${id}`;
}

export async function scheduleReview(skill: ReviewSkill, sourceId: string) {
  const key = reviewKey(skill, sourceId);
  await updateStudy(async (store) => {
    if ((await store.get(key)) !== undefined) {
      return;
    }

    const now = Date.now();
    const stages = days.map((day) => ({
      day,
      dueAt: new Date(now + day * 86_400_000).toISOString(),
      questionId: null,
      attempt: null,
    }));
    await store.put(key, {
      skill,
      sourceId,
      scheduledAt: new Date(now).toISOString(),
      stages,
    });
  });
}

export function reviewsFor(entries: readonly NotebookEntry[]): ReviewSchedule[] {
  return entries
    .flatMap((entry) => {
      if (entry.collection !== "setting" || !entry.recordId.startsWith("review:")) {
        return [];
      }

      const schedule = parseSchedule(entry.value);

      return schedule && entry.recordId === reviewKey(schedule.skill, schedule.sourceId)
        ? [schedule]
        : [];
    })
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
}

export function parseSchedule(raw: unknown): ReviewSchedule | undefined {
  const plan = object(raw);

  if (
    !identifier(plan.sourceId) ||
    !["fracoes", "porcentagem"].includes(String(plan.skill)) ||
    typeof plan.scheduledAt !== "string" ||
    !Array.isArray(plan.stages) ||
    plan.stages.length !== days.length
  ) {
    return undefined;
  }

  const valid = plan.stages.every((value, index) => {
    const stage = object(value);
    const attempt = object(stage.attempt);

    return (
      stage.day === days[index] &&
      typeof stage.dueAt === "string" &&
      Number.isFinite(Date.parse(stage.dueAt)) &&
      (stage.questionId === null || identifier(stage.questionId)) &&
      (stage.attempt === null ||
        (typeof attempt.choice === "string" &&
          typeof attempt.answeredAt === "string" &&
          (typeof attempt.correct === "boolean" || attempt.correct === null)))
    );
  });

  return valid ? (plan as unknown as ReviewSchedule) : undefined;
}
