export const archiveSections = [
  "institutions",
  "subjects",
  "assets",
  "exams",
  "lessons",
  "essays",
  "questions",
  "courses",
  "modules",
  "course_lessons",
  "lesson_studies",
  "course_study_orders",
  "essay_models",
  "essay_repertoires",
  "training_tracks",
  "training_stages",
  "training_items",
] as const;

export type ArchivePartSection = (typeof archiveSections)[number];
export type ArchiveTotals = Partial<Record<ArchivePartSection, number>>;

export function sectionQuery(types?: readonly ArchivePartSection[]) {
  if (!types) {
    return "";
  }

  if (!types.length || types.some((type) => !isSection(type))) {
    throw new TypeError("Selecione ao menos uma área válida do acervo.");
  }

  return `?${new URLSearchParams({ types: types.join(",") })}`;
}

export function isSection(value: unknown): value is ArchivePartSection {
  return archiveSections.some((section) => section === value);
}
