import { contentSchema, questionSolutionSchema } from "@atlas/core";
import { z } from "zod";
import { key, metadata, nullable, quantity, text } from "../format";

const choice = z.looseObject({
  letter: key,
  content: contentSchema,
  position: quantity,
});

export const question = z.looseObject({
  sourceKey: key,
  examSourceKey: key,
  number: quantity,
  code: nullable,
  subjectSlug: key,
  topicSlug: nullable,
  kind: key,
  difficulty: nullable,
  statement: contentSchema,
  context: contentSchema.nullable(),
  searchText: nullable,
  answer: nullable,
  sourceUrl: nullable,
  page: quantity.nullish(),
  metadata,
  hasSolution: z.boolean(),
  aliases: text.array(),
  external: z.boolean().optional(),
  choices: choice.array(),
  solution: questionSolutionSchema.nullable(),
});

export const coverage = z.looseObject({
  id: key,
  status: key,
  target: nullable,
});

export type Question = z.infer<typeof question>;
