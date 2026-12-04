import { contentSchema } from "@atlas/core";
import { z } from "zod";
import {
  created,
  define,
  encoded,
  identity,
  integer,
  nullable,
  optionalId,
  text,
} from "../contracts";

const entries = encoded(z.unknown().array());

export const essayModels = define(
  {
    ...identity,
    sourceKey: nullable,
    promptId: optionalId,
    institutionId: optionalId,
    board: text,
    year: integer,
    title: text,
    theme: text,
    author: nullable,
    genre: nullable,
    score: nullable,
    maxScore: nullable,
    content: encoded(contentSchema),
    comments: entries,
    sourceUrl: nullable,
    criteriaUrl: nullable,
    ...created,
  },
  [
    { field: "prompt_id", table: "essay_prompts" },
    { field: "institution_id", table: "institutions" },
  ],
);

export const essayRepertoires = define({
  ...identity,
  sourceKey: nullable,
  name: text,
  author: nullable,
  idea: text,
  uses: entries,
  limitNote: nullable,
  sourceUrl: nullable,
  ...created,
});
