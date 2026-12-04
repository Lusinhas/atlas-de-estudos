import { z } from "zod";
import { contentSchema } from "../../content";
import { assetDtoSchema, institutionRefDtoSchema } from "../catalog";
import { nullableText, number, pageOf, text, titled } from "../fields";

export const essaySummaryDtoSchema = titled.extend({
  theme: text,
  year: number,
  institution: institutionRefDtoSchema.nullable(),
  cover: assetDtoSchema.nullable(),
});

export const essayDetailDtoSchema = z.object({
  assets: assetDtoSchema.array(),
  essay: essaySummaryDtoSchema.extend({
    sourceUrl: nullableText,
    context: contentSchema,
  }),
});

export const essayListDtoSchema = pageOf(essaySummaryDtoSchema);

export type EssaySummaryDto = z.infer<typeof essaySummaryDtoSchema>;
export type EssayDetailDto = z.infer<typeof essayDetailDtoSchema>;
export type EssayListDto = z.infer<typeof essayListDtoSchema>;
