import {
  formulaGuideDtoSchema,
  fractionModelDtoSchema,
  guidedStudyDtoSchema,
} from "@atlas/core";
import { z } from "zod";
import { opening } from "../introductions";
import { archivedRelation } from "../relations";

const text = z.string();
const recommendation = z.object({
  id: text.optional(),
  label: text,
  focus: text.optional(),
});
const chapter = opening.partial().extend({
  title: text,
  unit: text,
  instruction: opening
    .partial()
    .extend({
      formulaGuide: formulaGuideDtoSchema.optional(),
      fractionModel: fractionModelDtoSchema.optional(),
    })
    .optional(),
  relation: archivedRelation.optional(),
  formulaGuide: formulaGuideDtoSchema.optional(),
  recommendedQuestions: recommendation.array().default([]),
  examQuestions: recommendation.array().default([]),
});
const theory = z.object({
  subject: text,
  chapter: text,
  formulaGuide: formulaGuideDtoSchema.optional(),
  sections: z.tuple([text, text]).array(),
  prose: z.object({ heading: text, paragraphs: text.array() }).array().optional(),
});

export const chapters = z.object({
  chapters: chapter.array(),
  extras: chapter.array(),
  additions: chapter.array(),
  editions: z.object({ unit: text, opening: text.array() }).array(),
  theory: theory.array(),
});
export const units = z
  .object({
    subject: text,
    unit: text,
    title: text,
    definition: text,
    terms: z.tuple([text, text]).array(),
    topics: z
      .object({ chapter: text, title: text, definition: text, outline: text })
      .array(),
  })
  .array();
export const extensions = z
  .object({
    subject: text,
    unit: text,
    title: text,
    track: text.optional(),
    afterChapter: text.optional(),
  })
  .array();
export const laboratories = z.record(text, guidedStudyDtoSchema);
export const families = z
  .object({
    sourceId: text,
    lessons: text.array(),
    support: text.optional(),
    credit: text.optional(),
    variants: z
      .object({
        support: text.optional(),
        situation: text.optional(),
        prompt: text,
        method: text,
        steps: text.array(),
        answer: text,
        answerParts: text.array().default([]),
      })
      .array(),
  })
  .array();

export type Directory = z.infer<typeof chapters>;
export type Chapter = Directory["chapters"][number];
export type Theory = z.infer<typeof theory>;
export type Family = z.infer<typeof families>[number];
export type Unit = z.infer<typeof units>[number];
export type Extension = z.infer<typeof extensions>[number];
