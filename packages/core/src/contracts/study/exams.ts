import { z } from "zod";
import { difficultySchema, examKindSchema, questionKindSchema } from "../../domain";
import { institutionRefDtoSchema, subjectRefDtoSchema } from "../catalog";
import { id, metadata, nullableText, number, pageOf, text } from "../fields";

export const examSummaryDtoSchema = z.object({
  id,
  year: number,
  booklet: text,
  title: text,
  phase: text,
  kind: examKindSchema,
  sourceUrl: nullableText,
  answerUrl: nullableText,
  institution: institutionRefDtoSchema,
  questionCount: number,
});

const question = z.object({
  id,
  number,
  code: nullableText,
  difficulty: difficultySchema.nullable(),
  kind: questionKindSchema,
  hasSolution: z.boolean(),
  subject: subjectRefDtoSchema.nullable(),
  statementPreview: text,
});
export const examDetailDtoSchema = z.object({
  questions: pageOf(question),
  exam: examSummaryDtoSchema.extend({ metadata }),
});

export type ExamSummaryDto = z.infer<typeof examSummaryDtoSchema>;
export type ExamDetailDto = z.infer<typeof examDetailDtoSchema>;
