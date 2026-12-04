import { conflicts, type Row, type Table } from "../../content";
import { digest } from "../../runtime";

export type Query = (sql: string) => Row[];

export function checkKeys(table: Table, query: Query) {
  const natural = conflicts[table.name];
  const comparable = table.name !== "course_lessons" && table.name !== "institutions";
  const columns = comparable ? [...new Set(["id", ...natural])] : natural;
  const actual = keys(table, columns, query);
  const expected = table.rows.map((row) => fingerprint(columns, row)).sort();

  if (actual.length !== expected.length || digest(actual) !== digest(expected)) {
    const counts = `${actual.length}/${expected.length}`;

    return `D1 ${table.name}: identidades divergentes (${counts}).`;
  }

  return null;
}

function keys(table: Table, columns: readonly string[], query: Query) {
  const values: string[] = [];
  const fields = columns.map((column) => `"${column}"`).join(",");
  let offset = "";

  while (true) {
    const page = query(
      `SELECT rowid AS cursor, ${fields} FROM "${table.name}" ` +
        offset +
        " ORDER BY rowid LIMIT 4000",
    );
    values.push(...page.map((row) => fingerprint(columns, row)));

    if (page.length < 4000) {
      return values.sort();
    }

    offset = "WHERE rowid > " + Number(page.at(-1)?.cursor);
  }
}

function fingerprint(columns: readonly string[], row: Row) {
  return JSON.stringify(columns.map((column) => row[column] ?? null));
}
