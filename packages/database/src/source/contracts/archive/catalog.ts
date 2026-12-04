import { z } from "zod";
import { key, metadata, nullable, quantity, relative, text } from "../format";

export const institution = z.looseObject({ slug: key, name: key, shortName: key });

export const subject = z.looseObject({
  slug: key,
  name: key,
  area: text,
  parentSlug: nullable,
  position: quantity,
});

export const exam = z.looseObject({
  sourceKey: key,
  institutionSlug: key,
  title: text,
  year: z.int(),
  phase: text,
  booklet: text,
  kind: key,
  sourceUrl: nullable,
  answerUrl: nullable,
  questionCount: quantity,
  metadata,
});

export const asset = z.looseObject({
  key: relative.refine((path) => !path.startsWith("@atlas/"), "Chave reservada."),
  sourcePath: relative,
  mime: key,
  bytes: quantity,
  width: z.int().positive().nullish(),
  height: z.int().positive().nullish(),
  alt: text,
  credit: nullable,
  caption: nullable,
});

export type Asset = z.infer<typeof asset>;
