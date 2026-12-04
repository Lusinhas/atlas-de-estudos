import type { QuestionDetailDto } from "@atlas/core";

type Question = Pick<QuestionDetailDto, "choices" | "answer" | "metadata">;
type Condition = "graded" | "annulled" | "disputed" | "unavailable";

export interface AnswerGuide {
  condition: Condition;
  letters: string[];
  sum?: string | null;
}

export function guideFor(
  { answer, choices, metadata }: Question,
  sum?: string | null,
): AnswerGuide {
  const key = (answer ?? "").trim();
  const status = keyCondition(key, metadata);

  if (sum !== undefined) {
    return {
      condition: status ?? (sum === null ? "unavailable" : "graded"),
      letters: [],
      sum,
    };
  }

  const letters = acceptedLetters(key);
  const valid = new Set(choices.map((option) => option.letter.trim().toUpperCase()));

  if (status === "annulled" || status === "unavailable") {
    return { condition: status, letters: [] };
  }

  if (!letters.length || !letters.every((letter) => valid.has(letter))) {
    return { condition: status ?? "unavailable", letters: [] };
  }

  return { condition: status ?? "graded", letters };
}

export function keyCondition(answer: string, metadata: Question["metadata"] = {}) {
  if (metadata.annulled === true || /^anulad[ao]$/iu.test(answer.trim())) {
    return "annulled";
  }

  if (metadata.keyDisputed === true || verifiedDispute(metadata.transcription)) {
    return "disputed";
  }

  if (metadata.practiceOnly === true || metadata.answerSource === "editorial") {
    return "unavailable";
  }
}

function verifiedDispute(evidence: unknown) {
  return (
    evidence !== null &&
    typeof evidence === "object" &&
    "status" in evidence &&
    evidence.status === "verified" &&
    "keyDisputed" in evidence &&
    evidence.keyDisputed === true
  );
}

export function acceptedLetters(answer: string) {
  const key = answer.trim().toUpperCase();

  if (!/^[A-E](?:(?:\s*\/\s*|\s+OU\s+)[A-E])*$/u.test(key)) {
    return [];
  }

  return Array.from(new Set(key.split(/\s*\/\s*|\s+OU\s+/u)));
}
