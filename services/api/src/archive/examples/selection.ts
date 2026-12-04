import type { LessonStudyDto } from "@atlas/core";
import type { StudyDocument } from "@atlas/db";
import type { QuestionSource } from "./sources";
import type { Variant } from "./supplements";

type Example = LessonStudyDto["examples"][number];
type Review = NonNullable<StudyDocument["bankExamples"]>[number];

export function selection(
  variants: Variant[],
  sources: Map<string, QuestionSource>,
  review?: Review[],
): Example[] {
  const selected =
    review &&
    new Map(
      review.map((entry, index) => [canonical(entry.sourceKey), { ...entry, index }]),
    );
  const seen = new Set<string>();
  const result: { example: Example; order: number }[] = [];

  for (const variant of variants) {
    const key = variant.sourceKey ?? variant.sourceId;
    const item = selected?.get(canonical(key));

    if (selected && (!item || (variant.focus && item.focus !== variant.focus))) {
      continue;
    }

    const example = resolve(variant, sources.get(key));

    if (example) {
      const identity = JSON.stringify([
        canonical(key),
        example.support,
        example.situation,
        example.prompt,
      ]);

      if (!seen.has(identity)) {
        seen.add(identity);
        result.push({ example, order: item?.index ?? 0 });
      }
    }
  }

  if (selected) {
    result.sort((left, right) => left.order - right.order);
  }

  return result.map(({ example }) => example);

  function canonical(key: string) {
    return sources.get(key)?.sourceKey ?? key;
  }
}

function resolve(variant: Variant, source?: QuestionSource): Example | undefined {
  const { sourceKey: _key, focus: _focus, ...content } = variant;
  const board = source?.board ?? content.board;
  const year = source?.year ?? content.year;
  const number = source?.number ?? content.number;

  if (!board || year === null || number === null || source?.kind === "redacao") {
    return;
  }

  const solved =
    content.answer.trim() || content.answerParts.some((part) => part.trim());
  const explained = content.method.trim() || content.steps.some((step) => step.trim());

  if (content.prompt.trim() && solved && explained) {
    return {
      ...content,
      questionId: source?.questionId ?? null,
      sourceUrl: source?.sourceUrl ?? null,
      board,
      year,
      number,
    };
  }
}
