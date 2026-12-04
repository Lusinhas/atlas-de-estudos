import { first } from "../../runtime";
import { booklets, verifiedSource } from "./registry";

export async function nextInBooklet(
  db: D1Database,
  source: unknown,
  current: { id: unknown; number: unknown; nextQuestionId?: unknown },
) {
  if (typeof source !== "string" || !verifiedSource(source)) {
    return current.nextQuestionId;
  }

  const [pair] = await booklets(db, source);

  if (!pair) {
    return current.nextQuestionId;
  }

  const next = await first<{ id: string }>(
    db,
    `
    SELECT id FROM student_questions WHERE exam_id IN (?,?) AND (number,id)>(?,?)
    ORDER BY number,id LIMIT 1
  `,
    pair.archive,
    pair.supplement,
    current.number,
    current.id,
  );

  return next?.id ?? null;
}
