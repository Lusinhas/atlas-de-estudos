import { z } from "zod";
import { text } from "../fields";

const dimension = z.int().positive();
const term = z.tuple([text, text]);
const source = z.tuple([text, z.httpUrl()]);
const figure = z.object({
  file: text,
  assetKey: text.min(1).max(500).optional(),
  width: dimension,
  height: dimension,
  alt: text,
  caption: text,
  author: text,
  source,
  license: text,
  licenseUrl: z.httpUrl(),
  edition: text,
});

const example = z.object({
  prompt: text,
  method: text,
  steps: text.array(),
  notes: text.array(),
  answer: text,
  figure: figure.optional(),
});

export const formulaGuideDtoSchema = z.object({
  idea: text,
  equations: text.array(),
  symbols: term.array(),
  notes: text.array(),
  example: example.optional(),
});

export type FormulaGuideDto = z.infer<typeof formulaGuideDtoSchema>;

export const formulaRelationDtoSchema = z.object({
  tex: text,
  spoken: text,
  terms: term.array(),
  interpretation: text,
  sources: source.array().default([]),
});

export type FormulaRelationDto = z.infer<typeof formulaRelationDtoSchema>;
