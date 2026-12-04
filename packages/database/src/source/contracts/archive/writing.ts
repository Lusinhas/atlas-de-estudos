import { contentSchema } from "@atlas/core";
import { z } from "zod";
import { key, metadata, nullable, text } from "../format";

const entry = {
  sourceKey: key,
  slug: key,
  institutionSlug: nullable,
  year: z.int(),
  title: text,
  theme: text,
  sourceUrl: nullable,
};

export const prompt = z.looseObject({
  ...entry,
  context: contentSchema,
  metadata: metadata.optional(),
});

export const repertoire = z.looseObject({
  sourceKey: key,
  slug: key,
  name: text,
  author: nullable,
  idea: text,
  uses: metadata.array(),
  limitNote: nullable,
  sourceUrl: nullable,
});
