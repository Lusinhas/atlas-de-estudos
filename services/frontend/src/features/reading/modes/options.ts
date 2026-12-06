import { partition } from "~/features/reading/content/chapters";
import { availableExamples } from "~/features/reading/examples/choices";
import type { Reading } from "~/features/reading/publication";

export const labels = {
  teoria: "Teoria",
  exemplos: "Exemplos resolvidos",
  exercicios: "Exercícios",
  rapida: "Aula rápida",
};
export type Mode = keyof typeof labels;

const allModes = Object.keys(labels) as Mode[];
const withoutExamples = allModes.filter((mode) => mode !== "exemplos");

export function modesFor({ lesson, study }: Reading): readonly Mode[] {
  if (study.guided || study.formulaGuide?.example || availableExamples(study).length) {
    return allModes;
  }

  return partition(lesson.content ?? []).examples.length ? allModes : withoutExamples;
}

export function modeLink(path: string, mode: Mode) {
  return path + (mode === "teoria" ? "" : `?modo=${mode}`);
}
