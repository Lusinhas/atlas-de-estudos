import type { StudyDocument } from "@atlas/db";
import { completeTitle } from "../previews";
import { restrictions } from "./revisions";
import { selection } from "./selection";
import { sources } from "./sources";
import type { Variant } from "./supplements";

export { restrictions } from "./revisions";
export { supplements } from "./supplements";

export async function questionMaterial(
  db: D1Database,
  key: string | null,
  document: StudyDocument,
  additional: Variant[],
) {
  const { application } = document;
  const previous = [...document.examples, ...additional];
  const review = document.bankExamplesRevised
    ? await restrictions(key, document.bankExamples ?? [])
    : undefined;
  const curated = document.adaptations;
  const variants = curated?.length
    ? review
      ? [...curated, ...previous]
      : curated
    : previous;
  const keys = new Set(variants.map((item) => item.sourceKey ?? item.sourceId));

  for (const item of review ?? []) {
    keys.add(item.sourceKey);
  }

  if (application) {
    keys.add(application.sourceKey);
  }

  const catalog = await sources(db, keys, application?.sourceKey);
  const origin = application && catalog.get(application.sourceKey);

  return {
    examples: selection(variants, catalog, review),
    bankExamples: [],
    application:
      application && origin?.title && origin.questionId && origin.kind !== "redacao"
        ? {
            questionId: origin.questionId,
            title:
              completeTitle(origin.title, application.title) ||
              `Questão ${origin.number}`,
            board: origin.board,
            year: origin.year,
            number: origin.number,
            phase: origin.phase,
          }
        : null,
  };
}
