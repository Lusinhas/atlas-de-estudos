import { z } from "zod";
import {
  areaSchema,
  difficultySchema,
  institutionSlugSchema,
  questionKindSchema,
  questionSortSchema,
} from "./classification";

export const institutionFilterSchema = institutionSlugSchema
  .array()
  .max(40)
  .refine((slugs) => new Set(slugs).size === slugs.length, "Instituição repetida.");

export const questionFilterSchema = z.object({
  q: z.string().trim().max(160).optional(),
  areas: areaSchema.array().max(4).optional(),
  institutions: institutionFilterSchema.optional(),
  difficulties: difficultySchema.array().max(3).optional(),
  kinds: questionKindSchema.array().max(3).optional(),
  phases: z.string().max(80).array().max(10).optional(),
  subjects: z.string().max(120).array().max(30).optional(),
  years: z.int().min(1990).max(2100).array().max(40).optional(),
  onlyWithSolution: z.boolean().optional(),
  sort: questionSortSchema.default("recentes"),
  pageSize: z.int().positive().max(100).default(24),
  page: z.int().positive().max(10_000).default(1),
});

const questionId = z.uuid();
const draft = z.string().max(20_000);
export const answerSchema = z.object({
  questionId,
  choice: z.string().max(8).optional(),
  selfAssessment: z.enum(["correct", "incorrect", "corrected"]).optional(),
  writing: draft.optional(),
});
export const noteSchema = z.object({
  questionId,
  review: z.boolean().default(false),
  body: draft,
});

const related = z.uuid().optional();
export const progressEventSchema = z.object({
  kind: z.enum([
    "lesson_started",
    "lesson_completed",
    "question_answered",
    "essay_saved",
    "training_completed",
  ]),
  subjectId: related,
  lessonId: related,
  questionId: related,
  essayPromptId: related,
  trainingTrackId: related,
  minutes: z.int().min(0).max(600).optional(),
  correct: z.boolean().optional(),
});

export type QuestionFilter = z.infer<typeof questionFilterSchema>;
export type AnswerInput = z.infer<typeof answerSchema>;
export type NoteInput = z.infer<typeof noteSchema>;
export type ProgressEventInput = z.infer<typeof progressEventSchema>;
