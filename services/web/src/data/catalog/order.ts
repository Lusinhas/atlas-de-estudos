import type { SearchResultDto } from "@atlas/core";

const subjects = ["lessons", "strategies", "questions", "essays"] as const;
const exams = ["questions", "lessons", "strategies", "essays"] as const;

export function searchOrder(intent: SearchResultDto["intent"]) {
  return intent === "questions" ? exams : subjects;
}
