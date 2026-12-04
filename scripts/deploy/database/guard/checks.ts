import { Institution, type Row, type Table } from "../../content";
import { abortIdentity, literal } from "../sql";
import { IdentityRules } from "./rules";

export function* checks(table: Table) {
  const rules = new IdentityRules(table.name);
  let tuples: string[] = [];
  let bytes = 0;

  for (const row of table.rows) {
    rules.validate(row);

    if (!rules.collisions.length) {
      continue;
    }

    const tuple = values(rules.columns, row);
    const size = Buffer.byteLength(tuple);

    if (tuples.length && (bytes + size > 64000 || tuples.length === 200)) {
      yield statement(rules, tuples);
      tuples = [];
      bytes = 0;
    }

    tuples.push(tuple);
    bytes += size;
  }

  if (tuples.length) {
    yield statement(rules, tuples);
  }
}

function values(columns: string[], row: Row) {
  const values = columns.map((column) => {
    const value = row[column];

    if (value instanceof Institution) {
      return `coalesce(${literal(value)},${literal(value.toJSON())})`;
    }

    return literal(value);
  });

  return "(" + values.join(",") + ")";
}

function statement(rules: IdentityRules, tuples: string[]) {
  const conflicts = rules.collisions.map(
    (predicate) =>
      `SELECT i.id FROM incoming i CROSS JOIN "${rules.name}" t WHERE ${predicate}`,
  );
  const abort = abortIdentity(rules.name, "bad.id");

  return (
    `WITH incoming(${rules.columns.join(",")}) AS (VALUES ${tuples.join(",")}),` +
    ` bad(id) AS (${conflicts.join(" UNION ALL ")}) ` +
    `SELECT ${abort} FROM bad LIMIT 1;`
  );
}
