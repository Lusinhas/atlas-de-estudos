import { Institution, type Row, type Table } from "../../content";
import { literal } from "../../database";
import { digest } from "../../runtime";
import type { Query } from "./keys";

export function compare(table: Table, expected: Row[], query: Query, issues: string[]) {
  const match = expected.map((row) => literal(table.key(row))).join(",");
  const institution = Object.hasOwn(expected[0] ?? {}, "institution_id")
    ? ",(SELECT slug FROM institutions WHERE id=t.institution_id) AS institution_slug"
    : "";
  const rows = query(
    `SELECT t.*${institution} FROM "${table.name}" AS t ` +
      `WHERE ${table.expression()} IN (${match})`,
  );
  const lookup = new Map(rows.map((row) => [table.key(row), row]));

  for (const record of expected) {
    const key = table.key(record);
    const row = lookup.get(key);
    const fields = Object.entries(record);

    if (!row || !fields.every(([field, value]) => equal(table, row, field, value))) {
      issues.push(`D1 ${table.name}: registro divergente em ${key}.`);
    }
  }
}

function equal(table: Table, row: Row, field: string, value: unknown) {
  const actual = row[field];

  if (table.name === "institutions" && field === "id") {
    return typeof actual === "string" && actual.length > 0;
  }

  if (value instanceof Institution) {
    return row.institution_slug === value.slug;
  }

  if (value && typeof value === "object") {
    try {
      return digest(JSON.parse(String(actual))) === digest(value);
    } catch {
      return false;
    }
  }

  return actual === (typeof value === "boolean" ? Number(value) : (value ?? null));
}
