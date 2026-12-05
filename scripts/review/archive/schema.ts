import { contentSchema } from "@atlas/core";
import { z } from "zod";

const text = z.string();
const index = z.int().positive();
const box = z.tuple([z.number(), z.number(), z.number(), z.number()]);
export const pageGeometry = z.object({
  bounds: box,
  lines: z.array(z.object({ box, text })),
});
const blocks = contentSchema.nullish().transform((value) => value ?? []);
const choices = z.array(
  z.object({
    letter: text,
    position: z.int().optional(),
    content: blocks,
    assetKey: text.nullish(),
  }),
);
const question = z.object({
  difficulty: text.nullish(),
  number: index,
  statement: blocks,
  context: blocks,
  choices,
});

export const supplied = question.extend({
  sourceKey: text,
  examSourceKey: text,
  answer: text.nullish(),
});
export const extracted = question.extend({
  label: text,
  sourceKey: text.nullish(),
  pages: z.array(index),
  officialAnswer: text.nullish(),
  issues: z.array(text),
});

export const evidence = z.object({
  ocrPages: z.array(index),
  images: z.array(
    z.object({
      page: index,
      box,
      owners: z.array(text),
      image: z
        .object({
          filename: text.regex(/^[a-f0-9]{24}\.webp$/u),
          sha256: text.regex(/^[a-f0-9]{64}$/u),
        })
        .optional(),
    }),
  ),
});

export type Supplied = z.infer<typeof supplied>;
export type Extracted = z.infer<typeof extracted>;
export type Graphic = z.infer<typeof evidence>["images"][number];
