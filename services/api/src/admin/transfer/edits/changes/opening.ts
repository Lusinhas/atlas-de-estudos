import {
  applyIntroduction,
  openingPlan,
  signature,
} from "../../../../archive/introductions";
import { Failure, isRow } from "../../../../runtime";
import type { LessonEdit } from "../format";

export async function newOpening(
  edit: LessonEdit,
  previous: unknown[],
  raw: string | null,
) {
  if (!edit.introduction && !raw) {
    return;
  }

  const plan = openingPlan.safeParse(raw && JSON.parse(raw));
  const reading = await applyIntroduction(previous, plan.data);

  if (!edit.introduction) {
    if (
      reading.introduction &&
      !(await applyIntroduction(edit.content, plan.data)).introduction
    ) {
      throw new Failure(
        409,
        "LESSON_CONFLICT",
        `Inclua os limites da introdução: ${edit.sourceKey}.`,
      );
    }

    return;
  }

  const { start, end } = edit.introduction;
  const original = reading.content;
  const section = edit.content.slice(start, end);
  const after = await signature(section);

  if (
    !after ||
    reading.introduction?.start !== start ||
    reading.introduction.end !== end ||
    section.length !== end - start ||
    !Array.isArray(original) ||
    !section.every((block, i) => sameRole(block, original[start + i]))
  ) {
    throw new Failure(
      409,
      "LESSON_CONFLICT",
      `A introdução da aula mudou: ${edit.sourceKey}.`,
    );
  }

  return {
    start,
    order: section.map((_, i) => i),
    before: after,
    after,
    revised: true as const,
  };
}

function sameRole(next: unknown, previous: unknown) {
  if (!isRow(next) || !isRow(previous) || next.type !== previous.type) {
    return false;
  }

  return next.type === "heading"
    ? !previous.id || next.id === previous.id
    : (next.role ?? "body") === (previous.role ?? "body");
}
