const legacy = [
  "institutions",
  "subjects",
  "assets",
  "exams",
  "lessons",
  "essays",
  "questions",
] as const;

export const archiveSections = [
  ...legacy,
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

export type ArchiveSection = (typeof legacy)[number];
export type ArchivePartSection = (typeof archiveSections)[number];
export type ArchiveTotals = Partial<Record<ArchivePartSection, number>>;

export function sectionQuery(
  types: readonly ArchivePartSection[] | undefined,
  mode: "legacy" | "parts",
) {
  if (!types) {
    return "";
  }

  const allowed: readonly string[] = mode === "legacy" ? legacy : archiveSections;

  if (!types.length || types.some((type) => !allowed.includes(type))) {
    throw new TypeError("Selecione ao menos uma área válida do acervo.");
  }

  return "?" + new URLSearchParams({ types: types.join(",") });
}

export function isSection(value: unknown): value is ArchivePartSection {
  return archiveSections.some((section) => section === value);
}
