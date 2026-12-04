import { z } from "zod";
import { distinctItems, identity, itemCount, itemId, letter } from "./fields";

const score = z.object({ id: itemId, correct: z.boolean() });
const feedback = score.extend({
  answer: letter,
  explanation: z.string().min(1).max(20_000).optional(),
});
const result = z.object({ ...identity, total: z.literal(itemCount) });
const passingScore = 2;

export const assessmentResultDtoSchema = z
  .discriminatedUnion("passed", [
    result.extend({
      passed: z.literal(false),
      correct: z.int().min(0).lt(passingScore),
      items: score.array().length(itemCount),
    }),
    result.extend({
      passed: z.literal(true),
      correct: z.int().min(passingScore).max(itemCount),
      items: feedback.array().length(itemCount),
    }),
  ])
  .refine(({ items }) => distinctItems(items), { path: ["items"] })
  .refine(
    ({ correct, items }) => correct === items.filter((item) => item.correct).length,
    { path: ["correct"] },
  );

export type AssessmentResultDto = z.infer<typeof assessmentResultDtoSchema>;
