import { z } from "zod";
import { areaSchema } from "../../domain";
import { lessonKindSchema } from "../../lessons";
import { number, text, titled } from "../fields";

export const courseRefDtoSchema = titled.extend({ area: areaSchema });
export const courseStageRefDtoSchema = titled.extend({
  position: number,
  trackSlug: text,
});

const reading = titled.extend({
  courseSlug: text,
  urlSlug: text,
  kind: lessonKindSchema,
  readingMinutes: number,
  module: titled,
});

export const courseOutlineDtoSchema = z.object({
  course: courseRefDtoSchema.extend({ description: text }),
  stages: courseStageRefDtoSchema
    .extend({ description: text, lessons: reading.array() })
    .array(),
  complements: reading.array(),
});

export type CourseOutlineDto = z.infer<typeof courseOutlineDtoSchema>;
