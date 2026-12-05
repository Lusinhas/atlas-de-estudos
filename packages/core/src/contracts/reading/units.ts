import { z } from "zod";
import { text } from "../fields";

const pair = z.tuple([text, text]);
const offset = z.int().nonnegative();

export const lessonIntroductionDtoSchema = z
  .object({
    start: offset,
    end: offset,
    breaks: offset.array().optional(),
  })
  .refine(({ start, end }) => end > start, {
    path: ["end"],
    message: "O fim da introdução precisa vir depois do início.",
  })
  .refine(({ start, end, breaks = [] }) => orderedBreaks(start, end, breaks), {
    path: ["breaks"],
    message: "Os tópicos devem seguir a ordem dos blocos da introdução.",
  });

export type LessonIntroductionDto = z.infer<typeof lessonIntroductionDtoSchema>;

export const guidedStudyDtoSchema = z.object({
  title: text,
  invite: text,
  definition: text,
  steps: z.object({ label: text, rows: pair.array(), explanation: text }).array(),
  refs: z.object({ label: text, url: z.httpUrl() }).array(),
});

export const lessonConceptDtoSchema = z.object({
  title: text,
  definition: text,
  outline: text,
  sections: z.object({ title: text, text }).array().optional(),
});

export const readingUnitDtoSchema = z.object({
  title: text,
  opening: text.array(),
  terms: pair.array(),
  lessons: z.object({ title: text, slug: text }).array(),
});

function orderedBreaks(start: number, end: number, breaks: number[]): boolean {
  let previous = start;

  for (const offset of breaks) {
    if (offset <= previous || offset >= end) {
      return false;
    }

    previous = offset;
  }

  return true;
}
