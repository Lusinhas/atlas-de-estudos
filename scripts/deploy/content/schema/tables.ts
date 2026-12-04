import type { Row } from "./fields";

export const conflicts = {
  institutions: ["slug"],
  subjects: ["slug"],
  exams: ["source_key"],
  assets: ["key"],
  questions: ["source_key"],
  question_choices: ["question_id", "letter"],
  question_solutions: ["question_id"],
  essay_prompts: ["source_key"],
  essay_repertoires: ["source_key"],
} as const;

export type Name = keyof typeof conflicts;

export class Table {
  constructor(
    readonly name: Name,
    readonly rows: Row[],
  ) {}
}
