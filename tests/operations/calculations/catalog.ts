import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { QuestionSolution } from "@atlas/core";

export interface Item {
  sourceKey: string;
  before: QuestionSolution;
  original: QuestionSolution;
}

const data = join(import.meta.dir, "../../../services/api/data/calculations");

export function entries(file: string): Item[] {
  return JSON.parse(readFileSync(join(data, `${file}.json`), "utf8"));
}

export function first(file: string) {
  const item = entries(file)[0];

  if (!item) {
    throw new Error(`Catálogo de cálculos vazio: ${file}.`);
  }

  return item;
}
