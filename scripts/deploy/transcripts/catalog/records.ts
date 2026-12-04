import { readdirSync, readFileSync } from "node:fs";
import { type Calculation, calculations } from "../../calculations/catalog";
import { digest } from "../../runtime";
import type { Reading } from "./types";
import { validReview } from "./validation";

export function reviews(
  formats = calculations(),
  notices: ReadonlyMap<string, string> = new Map(),
): Reading[] {
  const root = new URL("../../../../services/api/data/transcripts/", import.meta.url);
  const seen = new Set<string>();
  const records: Reading[] = [];

  for (const file of readdirSync(root)
    .filter((name) => name.endsWith(".json"))
    .sort()) {
    const rows: Reading[] = JSON.parse(readFileSync(new URL(file, root), "utf8"));

    for (const row of rows) {
      const id = row?.kind + "/" + row?.key;

      if (seen.has(id) || !validReview(row)) {
        throw new Error(`Conferência inválida ou duplicada: ${row?.key ?? file}`);
      }

      seen.add(id);
      const sourceWording = row.kind === "question" ? notices.get(row.key) : undefined;
      records.push(withFormat({ ...row, sourceWording }, formats.get(row.key)));
    }
  }

  return records;
}

function withFormat(row: Reading, format?: Calculation): Reading {
  if (!format || !row.solution) {
    return { ...row, formatted: undefined };
  }

  const latest = digest(row.solution.original);

  if (latest !== digest(format.before) && latest !== digest(format.original)) {
    throw new Error(`A conta revisada diverge da resolução conferida: ${row.key}`);
  }

  return { ...row, formatted: format.original };
}
