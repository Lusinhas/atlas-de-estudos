import type { NotebookEntry } from "../../../local";
import { courseKey, inspectStudy, type StudyStore } from "../../shared";
import { gate, proofKey, releaseAt, type SurpriseChallenge } from "../model";
import { completedLessons, completions, eligible } from "../selection";

export function readSurprise(course: string) {
  const key = courseKey(course);

  return inspectStudy(async (store) => {
    const { active } = gate(await store.get(key));

    return verifiedChallenge(store, course, active);
  });
}

export async function verifiedChallenge(
  store: StudyStore,
  course: string,
  active: SurpriseChallenge | null,
) {
  if (!active || !eligible(await completedLessons(store, course), course, active)) {
    return null;
  }

  const saved = await store.get(proofKey(active.id));

  return releaseAt(saved, course, active) === null ? active : null;
}

export function surpriseFor(entries: readonly NotebookEntry[], course: string) {
  const key = courseKey(course);
  const entry = entries.find(
    (row) => row.collection === "setting" && row.recordId === key,
  );

  const { active } = gate(entry?.value);

  if (!active || !eligible(completions(entries, course), course, active)) {
    return null;
  }

  const proof = entries.find(
    (row) => row.collection === "setting" && row.recordId === proofKey(active.id),
  );

  return releaseAt(proof?.value, course, active) === null ? active : null;
}
