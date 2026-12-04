import { type EditorialSection, editorialProjection } from "@atlas/db";
import { resources } from "./resources";

export { property } from "./fields";
export { choiceColumns, solutionColumns } from "./questions";
export { resources } from "./resources";

export type CollectionName = keyof typeof resources | EditorialSection;
export const names: readonly CollectionName[] = [
  "institutions",
  "subjects",
  "assets",
  "courses",
  "modules",
  "exams",
  "lessons",
  "essays",
  "questions",
  "course_lessons",
  "essay_models",
  "essay_repertoires",
  "training_tracks",
  "training_stages",
  "training_items",
  "lesson_studies",
  "course_study_orders",
];

export function isCollection(value: unknown): value is CollectionName {
  return typeof value === "string" && names.some((name) => name === value);
}

export function primary(name: CollectionName): name is keyof typeof resources {
  return Object.hasOwn(resources, name);
}

export function dataset(name: CollectionName) {
  return primary(name) ? resources[name] : editorialProjection(name);
}
