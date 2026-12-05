import type { NotebookEntry } from "../../../local";
import { type Receipt, readReceipt } from "./receipt";
import type { ReviewSchedule, ReviewStage } from "./types";

export function reviewAttempts(entries: readonly NotebookEntry[]) {
  const plans = new Map<string, Receipt[]>();

  for (const entry of entries) {
    const receipt = readReceipt(entry);

    if (!receipt) {
      continue;
    }

    const copies = plans.get(receipt.key) ?? [];
    copies.push(receipt);
    plans.set(receipt.key, copies);
  }

  return plans;
}

export function withReviewAttempts(plan: ReviewSchedule, receipts: Receipt[] = []) {
  const stages = plan.stages.map((stage) => {
    if (stage.attempt) {
      return stage;
    }

    const matches = receipts.filter(
      (entry) =>
        entry.schedule === plan.scheduledAt &&
        entry.stage.day === stage.day &&
        entry.stage.dueAt === stage.dueAt,
    );

    return earliestAttempt(matches) ?? stage;
  });

  return { ...plan, stages };
}

function earliestAttempt(receipts: Receipt[]) {
  let first: Receipt | undefined;

  for (const receipt of receipts) {
    if (first && !sameAttempt(first.stage, receipt.stage)) {
      return undefined;
    }

    if (
      !first ||
      receipt.time < first.time ||
      (receipt.time === first.time && receipt.id < first.id)
    ) {
      first = receipt;
    }
  }

  return first?.stage;
}

function sameAttempt(left: ReviewStage, right: ReviewStage) {
  return (
    left.assignmentId === right.assignmentId &&
    left.questionId === right.questionId &&
    left.attempt?.choice === right.attempt?.choice &&
    left.attempt?.correct === right.attempt?.correct
  );
}
