import type { ExamDetailDto } from "@atlas/core";

import { route } from "@/application/data";

export function composedBooklet({ exam }: ExamDetailDto) {
  const fields = exam.metadata;
  const included = fields?.includedNumbers;
  const missing = fields?.missingNumbers ?? [];
  const total = fields?.totalOriginal;

  if (
    fields?.relatedExamSourceKey &&
    Array.isArray(included) &&
    included.length < exam.questionCount &&
    typeof total === "number" &&
    Array.isArray(missing) &&
    missing.every(
      (number, index) =>
        Number.isInteger(number) &&
        number > (missing[index - 1] ?? 0) &&
        number <= total &&
        !included.includes(number),
    ) &&
    total - missing.length === exam.questionCount
  ) {
    return exam.id;
  }
}

export function questionPath(id: string, booklet?: string | null) {
  const path = route("questoes", id);

  return booklet ? `${path}?${new URLSearchParams({ caderno: booklet })}` : path;
}
