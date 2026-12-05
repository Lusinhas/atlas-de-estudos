import type { Study } from "~/features/reading/publication";

export function availableExamples(study: Study) {
  return [...(study.examples ?? []), ...(study.bankExamples ?? [])].filter(
    (entry) => entry.prompt && entry.answer && Array.isArray(entry.steps),
  );
}
