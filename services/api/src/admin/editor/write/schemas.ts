import {
  contentSchema,
  difficultySchema,
  examKindSchema,
  lessonKindSchema,
  questionKindSchema,
  questionSolutionSchema,
} from "@atlas/core";
import { z } from "zod";

import {
  choice,
  common,
  count,
  cover,
  id,
  link,
  metadata,
  optional,
  slug,
  text,
  transcriptionMetadata,
  year,
} from "./fields";

export type Resource = keyof typeof schemas;

type Question = z.infer<typeof schemas.questions>;
type Lesson = z.infer<typeof schemas.lessons>;

export type Changes = Record<string, unknown> &
  Partial<
    Pick<Lesson, "content"> &
      Pick<Question, "statement" | "context" | "choices" | "solution">
  >;

export const schemas = {
  exams: z.object({
    ...common,
    institutionId: id,
    year,
    phase: z.string().max(160).default(""),
    booklet: z.string().max(200).default(""),
    kind: examKindSchema.default("vestibular"),
    title: text,
    sourceUrl: link,
    answerUrl: link,
    metadata,
  }),
  essays: z.object({
    ...common,
    ...cover,
    slug,
    institutionId: id.nullable().default(null),
    year,
    title: text,
    theme: text,
    context: contentSchema,
    sourceUrl: link,
    metadata: transcriptionMetadata,
  }),
  lessons: z.object({
    ...common,
    ...cover,
    moduleId: id,
    slug,
    title: text,
    subtitle: optional,
    content: contentSchema,
    kind: lessonKindSchema.default("base"),
    readingMinutes: count,
    publishedAt: z.iso.datetime().nullable().default(null),
    position: count,
  }),
  questions: z.object({
    ...common,
    examId: id,
    number: z.int().positive(),
    code: optional,
    subjectId: id.nullable().default(null),
    topicId: id.nullable().default(null),
    kind: questionKindSchema.default("objetiva"),
    difficulty: difficultySchema.nullable().default(null),
    statement: contentSchema,
    context: contentSchema.nullable().default(null),
    answer: optional,
    sourceUrl: link,
    page: z.int().positive().nullable().default(null),
    metadata: transcriptionMetadata,
    choices: choice.array().max(40).default([]),
    solution: questionSolutionSchema.nullable().default(null),
  }),
};

export function table(resource: Resource) {
  return resource === "essays" ? "essay_prompts" : resource;
}

export function resource(value: string | undefined): value is Resource {
  return !!value && Object.hasOwn(schemas, value);
}
