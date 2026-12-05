import { scoped } from "~/features/identity/session/scope";
import type { Session } from "./state";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function storageKey(owner: string) {
  return scoped(`atlas.practice.simulation.v2.${owner}`);
}

export function restore(owner: string, storage?: Store): Session | null {
  try {
    const s = JSON.parse(
      (storage ?? sessionStorage).getItem(storageKey(owner)) ?? "null",
    ) as Session | null;

    if (
      !s ||
      !Array.isArray(s.items) ||
      !s.items.length ||
      !s.items[s.index] ||
      !s.items.every(
        (i) => typeof i.id === "string" && typeof i.revision === "string",
      ) ||
      !s.choices ||
      !s.elapsed ||
      (s.deadline !== null && !Number.isFinite(s.deadline))
    ) {
      return null;
    }

    return s;
  } catch {
    return null;
  }
}

export function persist(
  owner: string,
  session: Session | null,
  storage: Store = sessionStorage,
) {
  if (session) {
    storage.setItem(storageKey(owner), JSON.stringify(session));
  } else {
    storage.removeItem(storageKey(owner));
  }
}
