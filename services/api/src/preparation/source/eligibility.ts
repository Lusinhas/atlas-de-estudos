import { z } from "zod";

const text = z.string();
export const question = z.object({
  sourceKey: text,
  examSourceKey: text,
  number: z.int(),
  aliases: text.array(),
  kind: text,
  answer: text.nullish(),
  choices: z
    .object({
      letter: z.string(),
      content: z.unknown().array(),
      assetKey: text.nullish(),
      assetId: text.nullish(),
    })
    .array(),
  hasSolution: z.boolean(),
  solution: z
    .object({
      steps: z.unknown().array(),
      parts: z.unknown().array(),
      why: text.nullish(),
    })
    .nullish(),
});

export function eligibility(item: z.infer<typeof question>) {
  const eligible =
    item.kind !== "redacao" &&
    item.hasSolution &&
    Boolean(
      item.solution &&
        (item.solution.steps.length ||
          item.solution.parts.length ||
          item.solution.why?.trim()),
    );

  const letters = new Set(item.choices.map((choice) => choice.letter));
  const objective =
    eligible &&
    item.kind === "objetiva" &&
    item.answer != null &&
    letters.has(item.answer) &&
    letters.size === item.choices.length &&
    letters.size >= 2 &&
    letters.size <= 5 &&
    item.choices.every(
      (choice) =>
        /^[A-E]$/u.test(choice.letter) &&
        (choice.content.length || choice.assetId || choice.assetKey),
    );

  return { eligible, objective };
}
