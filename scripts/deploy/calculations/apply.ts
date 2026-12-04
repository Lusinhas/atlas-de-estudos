import type { Table } from "../content/schema";
import { literal } from "../database/sql/value";
import { Solutions } from "../transcripts/solutions/apply";
import { solutionStatements } from "../transcripts/solutions/sql";
import type { Calculation } from "./catalog";

export function applyCalculations(tables: Table[], catalog: Map<string, Calculation>) {
  const questions = tables.find((table) => table.name === "questions");
  const rows = tables.find((table) => table.name === "question_solutions")?.rows ?? [];
  const solutions = new Solutions(rows);
  const included = new Map<string, Calculation>();

  for (const question of questions?.rows ?? []) {
    const item = catalog.get(String(question.source_key));

    if (item) {
      included.set(item.sourceKey, item);
      solutions.apply(question, item);
    }
  }

  return included;
}

export function calculationStatements(catalog: Map<string, Calculation>) {
  return [...catalog.values()].flatMap(({ sourceKey: key, before, original }) => {
    const entry = { key, solution: { before, original } };
    const input = `WITH input(v) AS (VALUES (${literal(entry)}))`;

    return solutionStatements(entry, input, "q.source_key=i.v->>'$.key'");
  });
}
