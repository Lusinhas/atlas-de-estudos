import { identifier, object, type StudyStore } from "../../shared";
import type { completions } from "../selection/completion";
import { legacyCycle } from "./legacy";
import type { Checkpoint } from "./probability";

export function cycleKey(course: string) {
  return `cycle:${course}`;
}

export async function lastCycle(
  store: StudyStore,
  course: string,
  rows: ReturnType<typeof completions>,
): Promise<Checkpoint | null> {
  const row = object(await store.get(cycleKey(course)));

  if (
    typeof row.startedAt === "number" &&
    Number.isFinite(row.startedAt) &&
    Array.isArray(row.known) &&
    row.known.every((id) => typeof id === "string")
  ) {
    return {
      id: identifier(row.id) ? row.id : undefined,
      startedAt: row.startedAt,
      known: new Set(row.known),
    };
  }

  return legacyCycle(store, course, rows);
}
