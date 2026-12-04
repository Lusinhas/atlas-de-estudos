import type { Reference } from "../contracts";

export function referenceCondition(reference: Reference): string {
  const { field, table, target = "id", condition, path, item } = reference;
  const source = `x.${field}`;
  const filter = condition ? ` AND (${condition})` : "";
  const lookup = `SELECT 1 FROM ${table} parent WHERE parent.${target} =`;

  if (!path) {
    return `(${source} IS NULL OR EXISTS (${lookup} ${source}${filter}))`;
  }

  const value = item ? `json_extract(link.value, '${item}')` : "link.value";

  return `NOT EXISTS (
    SELECT 1 FROM json_each(${source}, '${path}') link
    WHERE ${value} IS NOT NULL AND NOT EXISTS (${lookup} ${value}${filter}))`;
}
