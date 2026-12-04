import { z } from "zod";
import { difficultySchema, questionKindSchema } from "../../domain";
import { institutionRefDtoSchema, subjectRefDtoSchema } from "../catalog";
import { id, nullableText, number, text, titled } from "../fields";

export const questionSearchHitDtoSchema = z.object({
  id,
  number: number.optional(),
  kind: questionKindSchema,
  statementPreview: text,
  difficulty: difficultySchema.nullable(),
  hasSolution: z.boolean(),
  exam: z.object({
    phase: text,
    year: number,
    institution: institutionRefDtoSchema,
  }),
  subject: subjectRefDtoSchema.omit({ id: true }).nullable(),
});
export const lessonSearchHitDtoSchema = titled.extend({
  courseSlug: text,
  urlSlug: text,
  subtitle: nullableText,
  readingMinutes: number,
});
export const essaySearchHitDtoSchema = titled.extend({
  year: number,
  institution: institutionRefDtoSchema.nullable(),
  theme: text,
});

export const searchResultDtoSchema = z.object({
  query: text,
  intent: z.literal("questions").optional(),
  essays: essaySearchHitDtoSchema.array(),
  lessons: lessonSearchHitDtoSchema.array(),
  strategies: lessonSearchHitDtoSchema.array().optional(),
  questions: questionSearchHitDtoSchema.array(),
});

export type QuestionSearchHitDto = z.infer<typeof questionSearchHitDtoSchema>;
export type LessonSearchHitDto = z.infer<typeof lessonSearchHitDtoSchema>;
export type EssaySearchHitDto = z.infer<typeof essaySearchHitDtoSchema>;
export type SearchResultDto = z.infer<typeof searchResultDtoSchema>;
