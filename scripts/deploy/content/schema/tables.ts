import type { Row } from "./fields";

export const conflicts = {
  institutions: ["slug"],
  subjects: ["slug"],
  exams: ["source_key"],
  assets: ["key"],
  questions: ["source_key"],
  question_choices: ["question_id", "letter"],
  question_solutions: ["question_id"],
  courses: ["slug"],
  modules: ["course_id", "slug"],
  lessons: ["source_key"],
  course_lessons: ["course_id", "lesson_id"],
  essay_prompts: ["source_key"],
  essay_models: ["source_key"],
  essay_repertoires: ["source_key"],
  training_tracks: ["slug"],
  training_stages: ["track_id", "slug"],
  training_items: ["id"],
} as const;

export type Name = keyof typeof conflicts;

export class Table {
  readonly keys: readonly string[];

  constructor(
    readonly name: Name,
    readonly rows: Row[],
  ) {
    const conflict = conflicts[name];
    this.keys = conflict.length > 1 && name !== "course_lessons" ? ["id"] : conflict;
  }

  key(row: Row) {
    return this.keys.map((key) => row[key]).join("|");
  }

  expression() {
    return this.keys.map((key) => `"${key}"`).join(" || '|' || ");
  }
}
