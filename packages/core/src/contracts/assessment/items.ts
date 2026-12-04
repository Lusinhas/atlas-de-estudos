import { z } from "zod";
import { contentSchema } from "../../content";
import { assetDtoSchema } from "../catalog";
import { id } from "../fields";
import { distinctItems, identity, itemCount, itemId, letter } from "./fields";

const richChoice = z
  .object({
    letter,
    content: contentSchema,
    asset: assetDtoSchema.nullable(),
  })
  .refine(({ content, asset }) => content.length > 0 || asset !== null);
const bankItem = z.object({
  id: itemId,
  questionId: id,
  context: contentSchema.nullable(),
  statement: contentSchema,
  assets: assetDtoSchema.array().max(100),
  choices: richChoice
    .array()
    .min(2)
    .max(5)
    .refine((choices) => unique(choices.map((choice) => choice.letter))),
});
const editorialItem = z.object({
  id: itemId,
  prompt: z.string().min(1).max(20_000),
  choices: z.string().min(1).max(5_000).array().min(2).max(5).refine(unique),
});
const item = z.union([bankItem, editorialItem]);

export const lessonAssessmentDtoSchema = z.object({
  ...identity,
  items: item
    .array()
    .length(itemCount)
    .refine(distinctItems)
    .refine((items) =>
      unique(items.flatMap((item) => ("questionId" in item ? [item.questionId] : []))),
    ),
});

export type LessonAssessmentDto = z.infer<typeof lessonAssessmentDtoSchema>;

function unique(values: string[]) {
  return new Set(values).size === values.length;
}
