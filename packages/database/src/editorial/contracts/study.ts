import {
  adaptedExampleDtoSchema,
  lessonStudyDtoSchema,
  readingUnitDtoSchema,
} from "@atlas/core";
import { z } from "zod";
import { assessment } from "../assessments";
import { nullable, text } from "./fields";
import { openingPlan } from "./opening";

const source = z.object({ sourceKey: text });
const focus = text.trim().min(1).max(500);
const example = adaptedExampleDtoSchema
  .omit({ questionId: true, sourceUrl: true })
  .extend({
    sourceKey: text.optional(),
    focus: focus.optional(),
    board: text.default(""),
    year: z.int().nullable().default(null),
    number: z.int().nullable().default(null),
    support: nullable.default(null),
    credit: nullable.default(null),
    situation: nullable.default(null),
    answerParts: text.array().default([]),
  });

const bankExample = z.strictObject({
  sourceKey: text.trim().min(1).max(1024),
  focus,
});

export const bankExamples = bankExample
  .array()
  .max(64)
  .refine(
    (items) => new Set(items.map((item) => item.sourceKey)).size === items.length,
    "A lista contém questões repetidas.",
  );

export const studyDocument = lessonStudyDtoSchema.extend({
  layout: openingPlan.optional(),
  examples: example.array(),
  adaptations: example.array().optional(),
  bankExamples: bankExamples.optional(),
  bankExamplesRevised: z.literal(true).optional(),
  assessment: assessment.optional(),
  assessmentRevised: z.literal(true).optional(),
  unit: readingUnitDtoSchema.extend({ lessons: source.array() }).nullable(),
  application: source.extend({ title: text }).nullable().default(null),
});

export type StudyDocument = z.infer<typeof studyDocument>;
