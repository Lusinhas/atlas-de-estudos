import type { ExamDetailDto } from "@atlas/core";

import type { BookletMap } from "./mapping";

const supported = new Map([
  ["fuvest", "1ª fase"],
  ["unicamp", "1ª fase"],
  ["uel", "Fase única"],
]);

export async function bookletMap({ exam, questions }: ExamDetailDto) {
  const institution = exam.institution.slug;

  if (supported.get(institution) !== exam.phase) {
    return;
  }

  const { default: records } = await import("../../../../resources/concordance.json");
  const index: Record<string, BookletMap> = records;
  const map = index[exam.id];

  if (
    !map ||
    (map.institution ?? "fuvest") !== institution ||
    map.questions.length !== questions.total ||
    questions.items.some((item) => map.questions[item.number - 1] !== item.id)
  ) {
    return;
  }

  return map;
}
