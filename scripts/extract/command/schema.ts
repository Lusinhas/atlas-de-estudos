import { z } from "zod";
import { reviewedRegions } from "../regions/schema";

export const job = z.strictObject({
  id: z
    .string()
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/)
    .max(160),
  pdf: z.string().min(1),
  key: z.string().min(1).optional(),
  version: z.string().min(1).optional(),
  expected: z.number().int().positive().optional(),
  kind: z.enum(["auto", "objective", "written", "sum"]).default("auto"),
  columns: z.enum(["auto", "one", "two"]).default("auto"),
  aliases: z.array(z.string().min(1)).default([]),
  only: z.array(z.number().int().positive()).min(1).optional(),
  pages: z.array(z.number().int().positive()).min(1).optional(),
  keyPages: z.array(z.number().int().positive()).min(1).optional(),
  section: z
    .string()
    .regex(/^[a-z]+$/i)
    .optional(),
  catalog: z.string().min(1).optional(),
  figures: reviewedRegions.optional(),
  sourceUrl: z.url({ protocol: /^https?$/ }).optional(),
  answerUrl: z.url({ protocol: /^https?$/ }).optional(),
  skip: z.array(z.number().int().positive()).default([]),
  ocr: z
    .string()
    .regex(/^[a-zA-Z0-9_+.-]+$/)
    .optional(),
});

export type Job = z.infer<typeof job>;
