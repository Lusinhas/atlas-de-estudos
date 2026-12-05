import type { Study } from "~/features/study/reader/publication";

export function availableExamples(study: Study) {
  return [...(study.examples ?? []), ...(study.bankExamples ?? [])].filter(
    (entry) => entry.prompt && entry.answer && Array.isArray(entry.steps),
  );
}
