import { courseKey } from "../../shared";
import { instrument } from "../challenge/network";
import type { SurpriseChallenge } from "../model";
import { candidates } from "../selection";
import { install, release } from "./install";
import { type LessonTransition, reserve } from "./reserve";
import { readSurprise } from "./state";

export async function checkSurprise(
  course: string,
  change: LessonTransition,
  signal?: AbortSignal,
): Promise<SurpriseChallenge | null> {
  if (signal?.aborted) {
    return readSurprise(course);
  }

  const key = courseKey(course);
  const selected = await reserve(key, course, change);

  if (!("completed" in selected) || !selected.completed) {
    return selected.active;
  }

  try {
    const pool = await candidates(course, selected.completed, signal);
    const confirmed = new Set(pool.map((candidate) => candidate.lessonId));

    for (const candidate of pool) {
      const plan = await instrument(candidate.lessonId, signal);

      if (plan) {
        return await install(
          key,
          course,
          selected,
          { candidate, confirmed, plan },
          signal,
        );
      }
    }
  } catch (error) {
    await release(key, course, selected);
    throw error;
  }

  return release(key, course, selected);
}
