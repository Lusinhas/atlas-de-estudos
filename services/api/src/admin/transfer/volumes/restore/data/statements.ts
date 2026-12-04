import type { Row } from "../../../../../runtime";
import { currentGeneration } from "../../../../objects";
import { property } from "../../catalog";
import { constraints } from "../validation";

export function writeRows(
  db: D1Database,
  table: string,
  specification: string[],
  records: Row[],
  verify: boolean,
) {
  const entries = specification.map((value) => value.replace(/^@/u, ""));
  const select = entries.map((column) => {
    const field = `json_extract(j.value,'$.${property(column)}')`;

    return table === "essay_prompts" && column === "metadata"
      ? `coalesce(${field},'{}')`
      : field;
  });
  const update = entries
    .filter((column) => column !== "id")
    .map((column) => `${column}=excluded.${column}`)
    .join(",");
  const { guard, args } = verify ? constraints(records) : { guard: "1", args: [] };
  const required = table === "assets" ? `(${guard}) AND (${currentGeneration})` : guard;
  select[0] = `CASE WHEN ${required} THEN ${select[0]} END`;

  const conflict = verify ? `ON CONFLICT(id) DO UPDATE SET ${update}` : "";

  return db
    .prepare(`INSERT INTO ${table}(${entries.join(",")})
    SELECT ${select.join(",")} FROM json_each(?) j WHERE true
    ${conflict}`)
    .bind(...args, JSON.stringify(records));
}
