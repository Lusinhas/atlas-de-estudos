import { digest, Failure } from "../../../../runtime";
import type { ExampleEdit } from "./input";

export async function changedExamples(
  edit: ExampleEdit | undefined,
  stored: string | null,
  key: string,
  study: string | null,
) {
  if (!edit) {
    return;
  }

  const current = JSON.stringify(JSON.parse(stored ?? "[]"));

  if (study && current === JSON.stringify(edit.items)) {
    return;
  }

  const signature = await digest(current);

  if (!study || (signature !== edit.before && signature !== edit.previous)) {
    throw new Failure(409, "LESSON_CONFLICT", `Os exemplos da aula mudaram: ${key}.`);
  }

  return edit.items;
}
