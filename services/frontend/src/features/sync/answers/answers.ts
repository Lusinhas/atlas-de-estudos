import type { Entry, Fields } from "~/features/sync/database";
import { findEntry, listCollections, update } from "~/features/sync/records";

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
  excerpt?: string;
  exam?: string;
  number?: number | string;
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
    { owner: expectedOwner },
  );

  if (attempt.reason) {
    await saveReason(questionId, attempt.reason, expectedOwner);
  }
}

export async function listAttempts(): Promise<Attempt[]> {
  const [answers, settings] = await listCollections("answer", "setting");

  return readAttempts([...answers, ...settings]);
}

export async function readAttempt(id: string): Promise<Attempt | undefined> {
  const [answer, reason] = await Promise.all([
    findEntry("answer", [id]),
    findEntry("setting", [`question-error:${id}`]),
  ]);

  return answer ? attempt(answer, reason?.value) : undefined;
}

export function readAttempts(rows: Entry[]): Attempt[] {
  const reasons = new Map(
    rows
      .filter((row) => row.collection === "setting")
      .filter(({ recordId }) => recordId.startsWith("question-error:"))
      .map(({ value }) => [value.id, value]),
  );

  return rows
    .filter((row) => row.collection === "answer")
    .map((row) => attempt(row, reasons.get(row.recordId)));
}

function attempt({ recordId: id, value }: Entry, reason?: Fields): Attempt {
  return {
    ...value,
    questionId: id,
    choice: String(value.choice ?? ""),
    correct: typeof value.correct === "boolean" ? value.correct : null,
    title: String(value.questionTitle ?? value.title ?? "Questão"),
    url: String(value.href ?? `/questoes/${encodeURIComponent(id)}`),
    reason: String(reason?.reason ?? value.reason ?? ""),
    subjectSlug: String(reason?.subjectId ?? value.subjectSlug ?? ""),
    reviewLater: !!value.review,
    excerpt: optionalText(value.excerpt),
    exam: optionalText(value.exam),
    number: optionalText(value.number),
  };
}

function optionalText(value: unknown) {
  const kept = typeof value === "string" || typeof value === "number";

  return kept && String(value).trim() ? String(value) : undefined;
}

export async function saveReason(id: string, reason: string, expectedOwner?: string) {
  const attempt = await readAttempt(id);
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
    { owner: expectedOwner },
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
