import type { Definition } from "../contracts";
import { referenceCondition } from "./references";

export function statement(section: string, definition: Definition, rows: number) {
  const { fields, keys, references } = definition;
  const columns = fields.map((field) => field.column);
  const mutable = columns.filter((column) => !keys.includes(column));
  const row = `(${columns.map(() => "?").join(",")})`;
  const tuples = Array.from({ length: rows }, () => row).join(",");
  const condition = references.map(referenceCondition).join(" AND ");
  const values = columns.map((column) =>
    column === keys[0] && condition
      ? `CASE WHEN ${condition} THEN x.${column} END`
      : `x.${column}`,
  );
  const updates = mutable.map((column) => `${column}=excluded.${column}`);
  const changes = mutable.map(
    (column) => `${section}.${column} IS NOT excluded.${column}`,
  );

  return `WITH incoming (${columns.join(",")}) AS (VALUES ${tuples})
    INSERT INTO ${section} (${columns.join(",")})
    SELECT ${values.join(",")} FROM incoming x WHERE 1
    ON CONFLICT (${keys.join(",")}) DO UPDATE SET ${updates.join(",")}
    WHERE ${changes.join(" OR ")}`;
}
