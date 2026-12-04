import { z } from "zod";
import { contentSchema } from "../../content";
import { id, nullableText, number, pageOf, text, titled } from "../fields";

const score = z.number().nullable();
export const essayModelSummaryDtoSchema = titled.extend({
  year: number,
  urlSlug: text,
  theme: text,
  board: text,
  genre: nullableText,
  author: nullableText,
  sourceUrl: nullableText,
  criteriaUrl: nullableText,
  score,
  maxScore: score,
});
export const essayModelDetailDtoSchema = essayModelSummaryDtoSchema.extend({
  comments: z.unknown().array(),
  content: contentSchema,
});
export const essayModelListDtoSchema = pageOf(essayModelSummaryDtoSchema);

export const essayRepertoireSummaryDtoSchema = z.object({
  id,
  slug: text,
  name: text,
  idea: text,
  author: nullableText,
  limits: nullableText,
  uses: z.unknown().array(),
  sourceUrl: nullableText,
});
export const essayRepertoireDetailDtoSchema = essayRepertoireSummaryDtoSchema;
export const essayRepertoireListDtoSchema = pageOf(essayRepertoireSummaryDtoSchema);

export const essayLibraryDtoSchema = z.object({
  counts: z.object({ models: number, prompts: number, repertoires: number }),
  recentModels: essayModelSummaryDtoSchema.array(),
  recentRepertoires: essayRepertoireSummaryDtoSchema.array(),
});

export type EssayModelSummaryDto = z.infer<typeof essayModelSummaryDtoSchema>;
export type EssayModelDetailDto = z.infer<typeof essayModelDetailDtoSchema>;
export type EssayModelListDto = z.infer<typeof essayModelListDtoSchema>;
export type EssayRepertoireSummaryDto = z.infer<typeof essayRepertoireSummaryDtoSchema>;
export type EssayRepertoireDetailDto = z.infer<typeof essayRepertoireDetailDtoSchema>;
export type EssayRepertoireListDto = z.infer<typeof essayRepertoireListDtoSchema>;
export type EssayLibraryDto = z.infer<typeof essayLibraryDtoSchema>;
