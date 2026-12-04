import { z } from "zod";
import { assetRefSchema, block } from "../metadata";

export const richTextSchema = z.string().max(120_000);
export type RichText = z.infer<typeof richTextSchema>;

const caption = z.string().max(200).optional();
const positive = z.int().positive();

export const paragraph = block.extend({
  type: z.literal("paragraph"),
  role: z.enum(["body", "lead", "note", "question"]).default("body"),
  text: richTextSchema,
});
export const heading = block.extend({
  type: z.literal("heading"),
  level: z.literal([2, 3, 4]),
  id: z.string().max(120).optional(),
  text: richTextSchema,
});
export const quote = block.extend({
  type: z.literal("quote"),
  text: richTextSchema,
  source: z.string().max(1000).optional(),
  attribution: richTextSchema.optional(),
});
export const list = block.extend({
  type: z.literal("list"),
  items: richTextSchema.array().min(1).max(200),
  ordered: z.boolean().default(false),
});
const columns = richTextSchema.array().max(30);
export const table = block.extend({
  type: z.literal("table"),
  caption: richTextSchema.optional(),
  rows: columns.array().max(200),
  headers: columns.default([]),
  columnWidths: z.number().positive().array().max(30).optional(),
});
export const figure = block.extend({
  type: z.literal("figure"),
  label: caption,
  asset: assetRefSchema,
  layout: z.enum(["inline", "wide", "full", "margin"]).default("wide"),
});
export const formula = block.extend({
  type: z.literal("formula"),
  label: caption,
  tex: z.string().min(1).max(20_000),
  display: z.boolean().default(true),
});
export const source = block.extend({
  type: z.literal("source"),
  text: richTextSchema.optional(),
  url: z
    .url({ protocol: /^https?$/ })
    .max(2000)
    .optional(),
  provider: z.string().max(300).optional(),
  page: positive.optional(),
  accessedAt: z.string().max(40).optional(),
});
export const callout = block.extend({
  type: z.literal("callout"),
  title: richTextSchema.optional(),
  text: richTextSchema,
  tone: z.enum(["info", "success", "warning", "danger", "note"]).default("note"),
});
export const divider = block.extend({ type: z.literal("divider") });

export type ParagraphBlock = z.infer<typeof paragraph>;
export type HeadingBlock = z.infer<typeof heading>;
export type QuoteBlock = z.infer<typeof quote>;
export type ListBlock = z.infer<typeof list>;
export type TableBlock = z.infer<typeof table>;
export type FigureBlock = z.infer<typeof figure>;
export type FormulaBlock = z.infer<typeof formula>;
export type SourceBlock = z.infer<typeof source>;
export type CalloutBlock = z.infer<typeof callout>;
export type DividerBlock = z.infer<typeof divider>;
