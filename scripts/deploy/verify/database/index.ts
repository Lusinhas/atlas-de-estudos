import type { Table } from "../../content";
import { checkKeys, type Query } from "./keys";
import { compare } from "./records";
import { samples } from "./sample";

export { verifyArchive } from "./archive";

export function verifyDatabase(tables: Table[], size: number, query: Query) {
  const issues: string[] = [];
  const selected = samples(tables, size);

  for (const table of tables) {
    const issue = checkKeys(table, query);

    if (issue) {
      issues.push(issue);
    }

    const rows = selected(table);

    for (let start = 0; start < rows.length; start += 40) {
      compare(table, rows.slice(start, start + 40), query, issues);
    }
  }

  return issues;
}
