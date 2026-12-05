import { LESSON_KIND_META, LESSON_KINDS, type LessonKind } from "./metadata";

const aliases = new Map<string, LessonKind>([
  ["normal", "base"],
  ["lesson", "base"],
  ["quick", "sub"],
  ["short", "sub"],
  ["advanced-problem", "advanced"],
  ["exam-problem", "exam"],
  ["unit-guide", "unit"],
  ["exam-strategy", "strategy"],
]);
const slugs = new Map(LESSON_KINDS.map((kind) => [LESSON_KIND_META[kind].slug, kind]));

export function isLessonKind(value: unknown): value is LessonKind {
  return typeof value === "string" && Object.hasOwn(LESSON_KIND_META, value);
}

export function normalizeLessonKind(value: unknown): LessonKind {
  if (isLessonKind(value)) {
    return value;
  }

  return typeof value === "string" ? (aliases.get(value) ?? "base") : "base";
}

export function lessonKindFromSlug(
  value: string | null | undefined,
): LessonKind | null {
  const slug = value?.trim().toLowerCase() ?? "";

  return isLessonKind(slug) ? slug : (slugs.get(slug) ?? null);
}

export function lessonKindSlug(kind: LessonKind) {
  return LESSON_KIND_META[kind].slug;
}

export function lessonKindLabel(kind: LessonKind) {
  return LESSON_KIND_META[kind].label;
}

export function lessonKindDivision(kind: LessonKind) {
  return LESSON_KIND_META[kind].division;
}
