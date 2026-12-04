import { literal } from "../database/sql/value";
import { solutionStatements } from "../transcripts/solutions/sql";
import type { Calculation } from "./catalog";

export function calculationStatements(catalog: Map<string, Calculation>) {
  return [...catalog.values()].flatMap(({ sourceKey: key, before, original }) => {
    const entry = { key, solution: { before, original } };
    const input = `WITH input(v) AS (VALUES (${literal(entry)}))`;

    return solutionStatements(entry, input, "q.source_key=i.v->>'$.key'");
  });
}
