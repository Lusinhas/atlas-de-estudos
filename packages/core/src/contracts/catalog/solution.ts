import { z } from "zod";
import { contentSchema } from "../../content";
import { solutionKindSchema } from "../../domain";
import { nullableText, number, text } from "../fields";

export const questionSolutionPartSchema = z.object({
  blocks: contentSchema,
  label: text.min(1).max(8),
  title: text.max(300).nullish(),
});
export const questionSolutionSchema = z.object({
  steps: contentSchema,
  parts: questionSolutionPartSchema.array(),
  why: nullableText,
  title: nullableText,
  kind: solutionKindSchema.nullable(),
  author: nullableText,
  sourceProvider: nullableText,
  sourcePage: number.nullable(),
  sourceUrl: nullableText,
});

export type QuestionSolutionPart = z.infer<typeof questionSolutionPartSchema>;
export type QuestionSolution = z.infer<typeof questionSolutionSchema>;
