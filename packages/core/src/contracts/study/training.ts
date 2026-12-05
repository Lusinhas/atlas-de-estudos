import { z } from "zod";
import { areaSchema, difficultySchema, trainingItemKindSchema } from "../../domain";
import { assetDtoSchema, institutionRefDtoSchema } from "../catalog";
import { id, nullableText, number, text, titled } from "../fields";

const stage = titled.extend({ description: text, position: number });
export const trainingTrackSummaryDtoSchema = stage.extend({
  cover: assetDtoSchema.nullable(),
  stageCount: number,
  itemCount: number,
  area: areaSchema.nullable(),
});
export const trainingItemDtoSchema = z.object({
  id,
  kind: trainingItemKindSchema,
  position: number,
  note: nullableText,
  lesson: titled
    .extend({ readingMinutes: number, urlSlug: text, courseSlug: text })
    .nullable(),
  essay: titled.extend({ year: number }).nullable(),
  question: z
    .object({
      id,
      number,
      statementPreview: text,
      difficulty: difficultySchema.nullable(),
      exam: z.object({ institution: institutionRefDtoSchema, year: number }),
    })
    .nullable(),
});
export const trainingTrackDetailDtoSchema = z.object({
  track: trainingTrackSummaryDtoSchema,
  stages: stage.extend({ items: trainingItemDtoSchema.array() }).array(),
});
export const trainingListDtoSchema = z.object({
  items: trainingTrackSummaryDtoSchema.array(),
});

export type TrainingTrackSummaryDto = z.infer<typeof trainingTrackSummaryDtoSchema>;
export type TrainingItemDto = z.infer<typeof trainingItemDtoSchema>;
export type TrainingTrackDetailDto = z.infer<typeof trainingTrackDetailDtoSchema>;
export type TrainingListDto = z.infer<typeof trainingListDtoSchema>;
