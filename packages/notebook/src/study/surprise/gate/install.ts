import { updateStudy } from "../../shared";
import type { instrument } from "../challenge/network";
import { cycleKey, Graduations, lastCycle } from "../chance";
import { gate } from "../model";
import { type candidates, completedLessons, eligible } from "../selection";
import { verifiedChallenge } from "./state";

interface Reservation {
  owner: string | null;
  ticket: string;
  sample: number;
  cycle: string | undefined;
}

interface Offer {
  candidate: Awaited<ReturnType<typeof candidates>>[number];
  confirmed: Set<string>;
  plan: NonNullable<Awaited<ReturnType<typeof instrument>>>;
}

export function install(
  key: string,
  course: string,
  reserved: Reservation,
  { candidate, confirmed, plan }: Offer,
  signal?: AbortSignal,
) {
  return updateStudy(async (store) => {
    const state = gate(await store.get(key));

    if (store.owner !== reserved.owner) {
      return null;
    }

    if (state.ticket !== reserved.ticket) {
      return verifiedChallenge(store, course, state.active);
    }

    const rows = await completedLessons(store, course);
    const scoped = rows.filter(
      (row) => row.scoped || (row.id && confirmed.has(row.id)),
    );
    const previous = await lastCycle(store, course, scoped);
    const graduations = new Graduations(scoped, previous);

    if (
      signal?.aborted ||
      previous?.id !== reserved.cycle ||
      reserved.sample >= graduations.tickets() ||
      !eligible(scoped, course, candidate)
    ) {
      await store.put(key, { ...state, ticket: null });

      return null;
    }

    const active = {
      ...candidate,
      id: crypto.randomUUID(),
      version: plan.version,
      itemIds: plan.items.map((item) => item.id),
      answers: {},
    };
    await store.put(cycleKey(course), graduations.checkpoint(Date.now(), active.id));
    await store.put(key, { ...state, active, ticket: null });

    return active;
  });
}

export function release(key: string, course: string, reserved: Reservation) {
  return updateStudy(async (store) => {
    const state = gate(await store.get(key));

    if (store.owner !== reserved.owner) {
      return null;
    }

    if (state.ticket === reserved.ticket) {
      await store.put(key, { ...state, ticket: null });
    }

    return verifiedChallenge(store, course, state.active);
  });
}
