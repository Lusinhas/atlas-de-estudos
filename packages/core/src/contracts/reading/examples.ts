import { z } from "zod";
import { id, nullableText, number, text } from "../fields";

const questionReference = z.object({
  questionId: id,
  board: text,
  year: number,
  number,
});

export const adaptedExampleDtoSchema = z.object({
  sourceId: text,
  sourceUrl: z.httpUrl().nullish(),
  questionId: id.nullable(),
  board: text,
  year: number.nullable(),
  number: number.nullable(),
  support: nullableText,
  credit: nullableText,
  situation: nullableText,
  prompt: text,
  method: text,
  steps: text.array(),
  answer: text,
  answerParts: text.array(),
});

export const bankExampleDtoSchema = questionReference.extend({ focus: text });

export type BankExampleDto = z.infer<typeof bankExampleDtoSchema>;

export const applicationDtoSchema = questionReference.extend({
  title: text,
  phase: text,
});
