import type { ExamDetailDto } from "@atlas/core";

const legacyCompletion =
  /^Bloco disciplinar completo, com [1-9]\d* questões discursivas e expectativa de resposta da Cops no mesmo documento\.(?:\s+|$)/u;

type Booklet = Pick<ExamDetailDto["exam"], "metadata" | "questionCount">;

export function partialCoverage({ metadata, questionCount }: Booklet) {
  const fields = metadata ?? {};
  const original =
    integer(fields.totalOriginal) ?? integer(fields.originalQuestionCount);

  if (
    !original ||
    !Number.isSafeInteger(questionCount) ||
    questionCount < 0 ||
    original <= questionCount
  ) {
    return;
  }

  const available = questionCount.toLocaleString("pt-BR");
  const total = original.toLocaleString("pt-BR");
  const summary = `${available} de ${total} questões disponíveis.`;
  const declared = integer(fields.questionCount);

  if (declared !== undefined && declared !== questionCount) {
    return summary;
  }

  const note =
    typeof fields.nativeCoverage === "string"
      ? fields.nativeCoverage.trim().replace(legacyCompletion, "")
      : "";
  const detail = note || coveredRange(fields.includedRange, original, questionCount);

  return detail ? `${summary} ${detail}` : summary;
}

function coveredRange(range: unknown, original: number, count: number) {
  if (Array.isArray(range) && range.length === 2) {
    const start = integer(range[0]);
    const end = integer(range[1]);

    if (start && end && end <= original && end - start + 1 === count) {
      return start === end ? `Questão ${start}.` : `Questões ${start} a ${end}.`;
    }
  }
}

function integer(value: unknown) {
  const parsed =
    typeof value === "string" && /^\d+$/u.test(value) ? Number(value) : value;

  if (typeof parsed === "number" && Number.isSafeInteger(parsed) && parsed > 0) {
    return parsed;
  }
}
