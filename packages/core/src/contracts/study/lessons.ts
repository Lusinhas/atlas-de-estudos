import { z } from "zod";
import { type ContentBlock, contentSchema } from "../../content";
import { areaSchema } from "../../domain";
import { lessonKindSchema } from "../../lessons";
import {
  assetDtoSchema,
  courseRefDtoSchema,
  courseStageRefDtoSchema,
} from "../catalog";
import { nullableText, number, pageOf, text, titled } from "../fields";
import { type LessonIntroductionDto, lessonStudyDtoSchema } from "../reading";

export const lessonSummaryDtoSchema = titled.extend({
  kind: lessonKindSchema,
  course: courseRefDtoSchema,
  module: titled,
  urlSlug: text,
  readingMinutes: number,
  excerpt: text,
  position: number,
  subtitle: nullableText,
  publishedAt: nullableText,
  cover: assetDtoSchema.nullable(),
});
const neighbor = lessonSummaryDtoSchema.nullable();
export const lessonDetailDtoSchema = z
  .object({
    stage: courseStageRefDtoSchema.nullable().optional(),
    study: lessonStudyDtoSchema.nullable().optional(),
    previous: neighbor,
    next: neighbor,
    assets: assetDtoSchema.array(),
    lesson: lessonSummaryDtoSchema.extend({ content: contentSchema }),
  })
  .refine(({ lesson, study }) => withinContent(lesson.content, study?.introduction), {
    path: ["study", "introduction"],
    message: "A introdução deve apontar para blocos presentes na aula.",
  });
export const lessonListDtoSchema = pageOf(lessonSummaryDtoSchema).extend({
  facets: z.object({
    areas: z.object({ area: areaSchema, count: number }).array(),
    kinds: z.object({ kind: lessonKindSchema, count: number }).array(),
    courses: courseRefDtoSchema
      .extend({
        description: text,
        position: number,
        count: number,
        stageCount: number.nonnegative().optional(),
      })
      .array(),
  }),
});

export type LessonSummaryDto = z.infer<typeof lessonSummaryDtoSchema>;
export type LessonDetailDto = z.infer<typeof lessonDetailDtoSchema>;
export type LessonListDto = z.infer<typeof lessonListDtoSchema>;

function withinContent(content: ContentBlock[], introduction?: LessonIntroductionDto) {
  if (!introduction) {
    return true;
  }

  const { end, breaks = [] } = introduction;

  return (
    end <= content.length &&
    breaks.every((index) => content[index]?.type === "paragraph")
  );
}
