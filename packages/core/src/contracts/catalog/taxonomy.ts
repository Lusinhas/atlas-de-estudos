import { z } from "zod";
import { areaSchema, institutionSlugSchema } from "../../domain";
import { id, number, text } from "../fields";

export const institutionRefDtoSchema = z.object({
  name: text,
  slug: institutionSlugSchema,
  shortName: text,
});
export const subjectRefDtoSchema = z.object({
  id,
  area: areaSchema,
  name: text,
  slug: text,
});

const questionCount = number;
export const institutionDtoSchema = institutionRefDtoSchema.extend({
  questionCount,
  years: number.array(),
  examCount: number,
});
export const subjectDtoSchema = subjectRefDtoSchema.extend({
  questionCount,
  parentId: id.nullable(),
});
export const areaSummaryDtoSchema = z.object({
  questionCount,
  area: areaSchema,
  subjectCount: number,
});
export const yearSummaryDtoSchema = z.object({ questionCount, year: number });

export const catalogDtoSchema = z.object({
  years: yearSummaryDtoSchema.array(),
  subjects: subjectDtoSchema.array(),
  areas: areaSummaryDtoSchema.array(),
  institutions: institutionDtoSchema.array(),
  totals: z.object({
    institutions: number,
    questions: number,
    exams: number,
    essays: number,
    lessons: number,
    trainingTracks: number,
  }),
});

export type InstitutionRefDto = z.infer<typeof institutionRefDtoSchema>;
export type SubjectRefDto = z.infer<typeof subjectRefDtoSchema>;
export type InstitutionDto = z.infer<typeof institutionDtoSchema>;
export type SubjectDto = z.infer<typeof subjectDtoSchema>;
export type AreaSummaryDto = z.infer<typeof areaSummaryDtoSchema>;
export type YearSummaryDto = z.infer<typeof yearSummaryDtoSchema>;
export type CatalogDto = z.infer<typeof catalogDtoSchema>;
