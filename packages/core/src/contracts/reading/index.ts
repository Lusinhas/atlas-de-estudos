import { z } from "zod";
import {
  adaptedExampleDtoSchema,
  applicationDtoSchema,
  bankExampleDtoSchema,
} from "./examples";
import { formulaGuideDtoSchema, formulaRelationDtoSchema } from "./formulas";
import { fractionModelDtoSchema } from "./fractions";
import {
  guidedStudyDtoSchema,
  lessonConceptDtoSchema,
  lessonIntroductionDtoSchema,
  readingUnitDtoSchema,
} from "./units";

export * from "./examples";
export * from "./formulas";
export * from "./fractions";
export * from "./units";

export const lessonStudyDtoSchema = z.object({
  examples: adaptedExampleDtoSchema.array(),
  bankExamples: bankExampleDtoSchema.array().optional(),
  guided: guidedStudyDtoSchema.nullable(),
  concept: lessonConceptDtoSchema.nullable(),
  introduction: lessonIntroductionDtoSchema.optional(),
  unit: readingUnitDtoSchema.nullable(),
  application: applicationDtoSchema.nullable().optional(),
  formulaGuide: formulaGuideDtoSchema.optional(),
  formulaRelation: formulaRelationDtoSchema.optional(),
  fractionModel: fractionModelDtoSchema.optional(),
  coursePosition: z.int().positive().optional(),
  courseTotal: z.int().positive().optional(),
});

export type LessonStudyDto = z.infer<typeof lessonStudyDtoSchema>;
