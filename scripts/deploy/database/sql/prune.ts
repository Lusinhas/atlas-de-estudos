import type { Table } from "../../content";
import { literal } from "./value";

export function* prune(table: Table, condition = "") {
  const expression = table.expression();
  const prefix = `DELETE FROM "${table.name}"`;
  const keys = table.rows.map((row) => table.key(row)).map((key) => Buffer.from(key));
  keys.sort(Buffer.compare);

  const filter = condition ? condition + " AND " : "";

  if (!keys.length) {
    yield prefix + (condition ? " WHERE " + condition : "") + ";";

    return;
  }

  yield `${prefix} WHERE ${filter}${expression} IS NULL;`;

  for (let index = 0; index < keys.length; index += 100) {
    const slice = keys.slice(index, index + 100);
    const lower = keys[index];
    const upper = keys[index + 100];
    const keep = slice.map((key) => literal(key.toString())).join(",");
    const conditions = [`${expression} NOT IN (${keep})`];

    if (index > 0 && lower) {
      conditions.push(`${expression} >= ${literal(lower.toString())}`);
    }

    if (upper) {
      conditions.push(`${expression} < ${literal(upper.toString())}`);
    }

    yield prefix + " WHERE " + filter + conditions.join(" AND ") + ";";
  }
}
