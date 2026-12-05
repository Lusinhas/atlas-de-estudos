import type { Fields } from "~/features/notebook/local/database";
import { entries, update } from "./records";

export interface Attempt extends Fields {
  questionId: string;
  choice: string;
  correct: boolean | null;
  title?: string;
  url?: string;
  subject?: string;
  subjectSlug?: string;
  reason?: string;
  reviewLater?: boolean;
}

export async function saveAttempt(attempt: Attempt, expectedOwner?: string) {
  const { questionId, title, url } = attempt;
  await update(
    "answer",
    questionId,
    (prior) => ({
      ...prior,
      ...attempt,
      questionTitle: title ?? prior.questionTitle,
      href: url ?? `/questoes/${encodeURIComponent(questionId)}`,
      review: attempt.reviewLater ?? prior.review ?? false,
      answeredAt: new Date().toISOString(),
      firstAttemptAt:
        prior.firstAttemptAt ?? prior.answeredAt ?? new Date().toISOString(),
    }),
    expectedOwner,
  );

  if (attempt.reason) {
    await saveReason(questionId, attempt.reason, expectedOwner);
  }
}

export async function listAttempts(): Promise<Attempt[]> {
  const rows = (await entries()).filter((row) => !row.deletedAt);
  const reasons = new Map(
    rows
      .filter(
        (r) => r.collection === "setting" && r.recordId.startsWith("question-error:"),
      )
      .map((r) => [r.value.id, r.value]),
  );

  return rows
    .filter((r) => r.collection === "answer")
    .map((row) => {
      const value = row.value;
      const reason = reasons.get(row.recordId);

      return {
        ...value,
        questionId: row.recordId,
        choice: String(value.choice ?? ""),
        correct: typeof value.correct === "boolean" ? value.correct : null,
        title: String(value.questionTitle ?? value.title ?? "Questão"),
        url: String(value.href ?? `/questoes/${encodeURIComponent(row.recordId)}`),
        reason: String(reason?.reason ?? value.reason ?? ""),
        subjectSlug: String(reason?.subjectId ?? value.subjectSlug ?? ""),
        reviewLater: !!value.review,
      };
    });
}

export async function saveReason(id: string, reason: string, expectedOwner?: string) {
  const attempt = (await listAttempts()).find((item) => item.questionId === id);
  await update(
    "setting",
    `question-error:${id}`,
    (prior) => ({
      ...prior,
      id,
      reason,
      title: attempt?.title,
      href: attempt?.url,
      subject: attempt?.subject,
      subjectId: attempt?.subjectSlug,
    }),
    expectedOwner,
  );
}

export async function setReview(
  questionId: string,
  marked: boolean,
  title?: string,
  url?: string,
) {
  await update("answer", questionId, (prior) => ({
    ...prior,
    questionId,
    review: marked,
    questionTitle: title ?? prior.questionTitle,
    href: url ?? prior.href,
  }));
}
