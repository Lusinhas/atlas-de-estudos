import { z } from "zod";
import { contentSchema } from "../../content";
import { areaSchema, difficultySchema, questionKindSchema } from "../../domain";
import {
  assetDtoSchema,
  institutionRefDtoSchema,
  questionSolutionSchema,
  subjectRefDtoSchema,
  yearSummaryDtoSchema,
} from "../catalog";
import { id, metadata, nullableText, number, pageOf, text } from "../fields";
import { examSummaryDtoSchema } from "./exams";

const counted = { count: number };
const exam = examSummaryDtoSchema.omit({
  sourceUrl: true,
  answerUrl: true,
  questionCount: true,
});
export const questionListItemDtoSchema = z.object({
  id,
  exam,
  number,
  kind: questionKindSchema,
  code: nullableText,
  page: number.nullable(),
  subject: subjectRefDtoSchema.nullable(),
  topic: subjectRefDtoSchema.omit({ area: true }).nullable(),
  difficulty: difficultySchema.nullable(),
  statementPreview: text,
  sourceUrl: nullableText,
  createdAt: text,
  hasSolution: z.boolean(),
});
export const questionChoiceDtoSchema = z.object({
  id,
  asset: assetDtoSchema.nullable(),
  letter: text,
  position: number,
  content: contentSchema,
});
export const questionDetailDtoSchema = questionListItemDtoSchema.extend({
  nextQuestionId: id.nullable().optional(),
  metadata,
  context: contentSchema.nullable(),
  statement: contentSchema,
  choices: questionChoiceDtoSchema.array(),
  assets: assetDtoSchema.array(),
  solution: questionSolutionSchema.nullable(),
  answer: nullableText,
});

export const facetCountSchema = z.object({ ...counted, value: text });
export const questionFacetsDtoSchema = z.object({
  subjects: subjectRefDtoSchema.extend(counted).array(),
  institutions: institutionRefDtoSchema.extend(counted).array(),
  areas: z.object({ ...counted, area: areaSchema }).array(),
  kinds: z.object({ ...counted, kind: questionKindSchema }).array(),
  difficulties: z.object({ ...counted, difficulty: difficultySchema }).array(),
  years: yearSummaryDtoSchema.array(),
  phases: facetCountSchema.array(),
});
export const questionListDtoSchema = pageOf(questionListItemDtoSchema).extend({
  facets: questionFacetsDtoSchema,
});

export type QuestionListItemDto = z.infer<typeof questionListItemDtoSchema>;
export type QuestionChoiceDto = z.infer<typeof questionChoiceDtoSchema>;
export type QuestionDetailDto = z.infer<typeof questionDetailDtoSchema>;
export type FacetCount = z.infer<typeof facetCountSchema>;
export type QuestionFacetsDto = z.infer<typeof questionFacetsDtoSchema>;
export type QuestionListDto = z.infer<typeof questionListDtoSchema>;
