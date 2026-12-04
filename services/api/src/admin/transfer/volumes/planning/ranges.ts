import { Failure, rows } from "../../../../runtime";
import { type CollectionName, dataset } from "../catalog";
import { capacity, target } from "./limits";

export interface Range {
  first: string;
  last: string;
  depth: number;
  count: number;
  json: number;
  blobs: number;
}

export const tree = `tree(id,depth) AS (
  SELECT id,0 FROM subjects WHERE parent_id IS NULL
  UNION ALL SELECT s.id,t.depth+1 FROM tree t JOIN subjects s ON s.parent_id=t.id
)`;

export async function ranges(db: D1Database, name: CollectionName) {
  const { table, key, record } = dataset(name);
  const taxonomy = name === "subjects";
  const bytes = name === "assets" ? "(512+512*((x.bytes+511)/512))" : "0";
  const result = await rows<Range>(
    db,
    `
    WITH RECURSIVE ${taxonomy ? `${tree},` : ""} sizes AS MATERIALIZED(
      SELECT ${key} AS k,${taxonomy ? "t.depth" : "0"} AS depth,
        length(CAST(${record} AS BLOB))+1 AS j,${bytes} AS b
      FROM ${table} x ${taxonomy ? "JOIN tree t ON t.id=x.id" : ""}
    ), ordered AS(
      SELECT *,row_number() OVER path AS n,sum(j+b) OVER path AS used
      FROM sizes WINDOW path AS (PARTITION BY depth ORDER BY k ROWS UNBOUNDED PRECEDING)
    )
    SELECT min(k) AS first,max(k) AS last,depth,count(*) AS count,
      sum(j)+1 AS json,sum(b) AS blobs
    FROM ordered GROUP BY depth,(n-1)/CAST(? AS INTEGER),(used-j-b)/CAST(? AS INTEGER),
      (used-1)/CAST(? AS INTEGER)
    ORDER BY depth,first`,
    capacity(name),
    target,
    target,
  );

  if (taxonomy) {
    const expected = await db
      .prepare("SELECT count(*) AS n FROM subjects")
      .first<number>("n");

    if (result.reduce((n, group) => n + group.count, 0) !== expected) {
      throw new Failure(
        409,
        "SUBJECT_TREE",
        "A hierarquia dos assuntos tem um vínculo inválido.",
      );
    }
  }

  return result;
}
