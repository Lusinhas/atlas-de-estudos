import { lessonDetailDtoSchema, questionDetailDtoSchema } from "@atlas/core";
import { z } from "zod";

const id = z.uuid();
export const summary = z
  .object({
    id,
    title: z.string(),
    courseSlug: z.string(),
    urlSlug: z.string(),
    readingMinutes: z.number(),
  })
  .strict();
export const download = z.object({
  lesson: lessonDetailDtoSchema,
  questions: z.array(questionDetailDtoSchema).length(5),
});
const hit = z
  .object({ id, board: z.string(), year: z.int(), number: z.int() })
  .strict();
export const reviews = z.object({
  items: z.array(
    z.object({ skill: z.string(), title: z.string(), questions: z.array(hit) }),
  ),
});
export const surprise = z.object({
  items: z.array(
    z
      .object({
        lessonId: id,
        title: z.string(),
        slug: z.string(),
        urlSlug: z.string(),
      })
      .strict(),
  ),
});
