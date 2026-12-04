import { rows } from "../../../../runtime";
import { dataset } from "../catalog";
import { maximum, stale } from "../planning";
import type { Selection } from "./selection";

export async function records(db: D1Database, part: Selection) {
  const { section, first, last, count, depth } = part;
  const { key, table, record } = dataset(section);
  const taxonomy = section === "subjects";
  const ancestors = `ancestry(root,parent,depth) AS (
    SELECT id,parent_id,0 FROM subjects WHERE id BETWEEN ?1 AND ?2
    UNION ALL SELECT a.root,p.parent_id,a.depth+1 FROM ancestry a
    JOIN subjects p ON p.id=a.parent WHERE a.depth<?4
  ),`;
  const bytes = section === "assets" ? "512+512*((x.bytes+511)/512)" : "0";
  const query = `WITH RECURSIVE ${taxonomy ? ancestors : ""} subset AS MATERIALIZED (
    SELECT ${key} AS k,${record} AS value,${bytes} AS b FROM ${table} x
    WHERE ${key} BETWEEN ?1 AND ?2 ${
      taxonomy
        ? `AND x.id IN
      (SELECT root FROM ancestry WHERE depth=?4 AND parent IS NULL)`
        : ""
    }
    ORDER BY ${key} LIMIT ?3
  ), sizes AS (SELECT sum(length(CAST(value AS BLOB))+1+b) AS n FROM subset)
  SELECT CASE WHEN sizes.n<=${maximum} THEN value END AS value
  FROM subset CROSS JOIN sizes ORDER BY k`;
  const result = await rows<{ value: string | null }>(
    db,
    query,
    first,
    last,
    count + 1,
    ...(taxonomy ? [depth] : []),
  );

  if (result.length !== count || result.some((row) => row.value === null)) {
    stale();
  }

  return result.map((row) => row.value ?? "");
}
