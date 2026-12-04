import { courseKey, inspectStudy, type StudyStore } from "../../shared";
import { gate, proofKey, releaseAt } from "../model";
import { completedLessons, eligible } from "../selection";

export async function challenge(store: StudyStore, course: string, id: string) {
  const key = courseKey(course);
  const state = gate(await store.get(key));
  const active = state.active;

  if (!active || active.id !== id) {
    throw new Error("O treino ativo foi alterado em outro aparelho.");
  }

  if (!eligible(await completedLessons(store, course), course, active)) {
    throw new Error("A conclusão desta aula não está mais registrada.");
  }

  if (releaseAt(await store.get(proofKey(id)), course, active) !== null) {
    throw new Error("Este treino já foi concluído.");
  }

  return { key, state, active, owner: store.owner };
}

export function current(course: string, id: string) {
  return inspectStudy((store) => challenge(store, course, id));
}
