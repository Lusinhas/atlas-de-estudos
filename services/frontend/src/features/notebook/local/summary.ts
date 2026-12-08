import type { Entry } from "~/features/notebook/database";
import { entries } from "~/features/notebook/records";
import { readAttempts } from "./answers";
import type { Step } from "./plans";

export interface Summary {
  records: number;
  due: number;
  mistakes: number;
}

export async function summary(): Promise<Summary> {
  const rows = live(await entries());

  return {
    records: rows.filter((row) => row.collection !== "setting").length,
    due: dueSteps(rows).length,
    mistakes: readAttempts(rows).filter((attempt) => attempt.reason).length,
  };
}

export function live(rows: Entry[]) {
  return rows.filter((row) => !row.deletedAt);
}

export function reviewPlans(rows: Entry[]) {
  return rows.filter(
    (row) =>
      row.collection === "setting" &&
      Array.isArray(row.value.steps) &&
      row.value.steps.length > 0,
  );
}

export function dueSteps(rows: Entry[], now = Date.now()) {
  const answered = new Set(
    rows.filter((row) => row.collection === "answer").map((row) => row.recordId),
  );

  return reviewPlans(rows)
    .flatMap((row) => row.value.steps as Step[])
    .filter((step) => Date.parse(step.due) <= now && !answered.has(step.id))
    .sort((left, right) => left.due.localeCompare(right.due));
}
