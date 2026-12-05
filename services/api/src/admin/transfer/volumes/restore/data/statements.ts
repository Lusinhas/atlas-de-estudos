import type { Row } from "../../../../../runtime";
import { currentGeneration } from "../../../../objects";
import { property } from "../../catalog";
import { constraints } from "../validation";
import { batches } from "./batches";

export function* writeRows(
  db: D1Database,
  table: string,
  specification: string[],
  records: Row[],
  verify: boolean,
) {
  const entries = specification.map((value) => value.replace(/^@/u, ""));
  const properties = entries.map(property);

  if (table === "assets") {
    properties.push("epoch", "previousId", "previousLocation");
  }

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
  const conflict = verify ? `ON CONFLICT(id) DO UPDATE SET ${update}` : "";
  const project = (record: Row) =>
    Object.fromEntries(properties.map((key) => [key, record[key]]));

  for (const { originals, input } of batches(records, project)) {
    const { guard, args } = verify ? constraints(originals) : { guard: "1", args: [] };
    const required =
      table === "assets" ? `(${guard}) AND (${currentGeneration})` : guard;
    const values = [`CASE WHEN ${required} THEN ${select[0]} END`, ...select.slice(1)];

    yield db
      .prepare(`INSERT INTO ${table}(${entries.join(",")})
      SELECT ${values.join(",")} FROM json_each(?) j WHERE true
      ${conflict}`)
      .bind(...args, input);
  }
}
