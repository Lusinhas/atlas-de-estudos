import { draw, identifier, object, updateStudy } from "../../shared";
import { Graduations, lastCycle } from "../chance";
import { gate, proofKey, releaseAt } from "../model";
import { completedLessons, eligible } from "../selection";
import { readSurprise } from "./state";

export interface LessonTransition {
  fromLessonId: string;
  toLessonId: string;
}

export async function reserve(key: string, course: string, change: LessonTransition) {
  const { fromLessonId, toLessonId } = object(change);

  if (
    !identifier(fromLessonId) ||
    !identifier(toLessonId) ||
    fromLessonId.toLowerCase() === toLessonId.toLowerCase()
  ) {
    return { active: await readSurprise(course) } as const;
  }

  return updateStudy(async (store) => {
    const state = gate(await store.get(key));
    const now = Date.now();

    if (state.active) {
      const proof = await store.get(proofKey(state.active.id));
      const until = releaseAt(proof, course, state.active);

      if (
        until === null &&
        eligible(await completedLessons(store, course), course, state.active)
      ) {
        return { active: state.active } as const;
      }

      state.active = null;
      state.cooldownUntil = Math.max(state.cooldownUntil, until ?? 0);
      await store.put(key, state);
    }

    if (state.cooldownUntil > now || (state.ticket && state.ticketUntil > now)) {
      return { active: state.active } as const;
    }

    const completed = await completedLessons(store, course);

    if (!completed.length) {
      return { active: null } as const;
    }

    const previous = await lastCycle(store, course, completed);
    const sample = draw(200);

    if (sample >= new Graduations(completed, previous).tickets()) {
      return { active: null } as const;
    }

    const ticket = crypto.randomUUID();
    await store.put(key, { ...state, ticket, ticketUntil: now + 45_000 });

    return {
      completed,
      ticket,
      sample,
      cycle: previous?.id,
      owner: store.owner,
    };
  });
}
