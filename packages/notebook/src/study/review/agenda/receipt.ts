import type { NotebookEntry } from "../../../local";
import { identifier, object } from "../../shared";
import type { ReviewStage } from "./types";

const prefix = "review-attempt:";

export interface Receipt {
  id: string;
  key: string;
  schedule: string;
  stage: ReviewStage;
  time: number;
}

export const attemptPrefix = (key: string) => `${prefix}${key}:`;

export function readReceipt(entry: NotebookEntry): Receipt | undefined {
  const id = entry.recordId;

  if (entry.collection !== "setting" || !id.startsWith(prefix)) {
    return undefined;
  }

  const { key, schedule, stage } = object(entry.value);

  if (typeof key !== "string" || typeof schedule !== "string") {
    return undefined;
  }

  const start = attemptPrefix(key);
  const parsed = completedStage(stage);

  if (!parsed || !id.startsWith(start) || !identifier(id.slice(start.length))) {
    return undefined;
  }

  return { id, key, schedule, ...parsed };
}

function completedStage(value: unknown) {
  const stage = object(value);
  const attempt = object(stage.attempt);
  const time =
    typeof attempt.answeredAt === "string" ? Date.parse(attempt.answeredAt) : NaN;

  if (
    (stage.day !== 2 && stage.day !== 7 && stage.day !== 14) ||
    typeof stage.dueAt !== "string" ||
    typeof stage.assignmentId !== "string" ||
    !stage.assignmentId ||
    !identifier(stage.questionId) ||
    typeof attempt.choice !== "string" ||
    !attempt.choice.trim() ||
    attempt.choice.length > 128 ||
    (typeof attempt.correct !== "boolean" && attempt.correct !== null) ||
    !Number.isFinite(time)
  ) {
    return undefined;
  }

  return { stage: stage as unknown as ReviewStage, time };
}
