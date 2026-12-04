import { readdirSync, readFileSync } from "node:fs";
import { type QuestionSolution, questionSolutionSchema } from "@atlas/core";
import { atlas } from "../transcripts/solutions/fields";

export interface Calculation {
  sourceKey: string;
  before: QuestionSolution;
  original: QuestionSolution;
}

const credits = [
  "author",
  "kind",
  "sourcePage",
  "sourceUrl",
  "sourceProvider",
] as const;

export function calculations() {
  const path = new URL("../../../services/api/data/calculations/", import.meta.url);
  const results = new Map<string, Calculation>();

  for (const file of readdirSync(path)
    .filter((name) => name.endsWith(".json"))
    .sort()) {
    const rows: Calculation[] = JSON.parse(readFileSync(new URL(file, path), "utf8"));

    for (const row of rows) {
      if (results.has(row.sourceKey) || !valid(row)) {
        throw new Error(`Revisão de cálculo inválida ou repetida: ${row.sourceKey}`);
      }

      results.set(row.sourceKey, row);
    }
  }

  return results;
}

function valid(row: Calculation) {
  return (
    typeof row.sourceKey === "string" &&
    row.sourceKey.length > 0 &&
    questionSolutionSchema.safeParse(row.before).success &&
    questionSolutionSchema.safeParse(row.original).success &&
    atlas(row.before) &&
    atlas(row.original) &&
    credits.every((k) => row.before[k] === row.original[k]) &&
    Boolean(row.original.steps.length || row.original.parts.length || row.original.why)
  );
}
