import { conflicts, type Table } from "../content/schema";

export function seedGroup(table: Table, columns: string[]): [string, string] {
  const fields = columns.join(",");
  const insert = `INSERT INTO ${table.name} (${fields})`;
  const keys = conflicts[table.name].join(",");
  const conflict = ` ON CONFLICT (${keys}) DO NOTHING;`;

  if (!columns.includes("question_id")) {
    return [insert + " VALUES ", conflict];
  }

  const projection = columns.map((key) =>
    key === "question_id" ? "q.id" : "i." + key,
  );
  const select = `) ${insert} SELECT ${projection.join(",")}
    FROM items i JOIN questions q ON q.source_key=i.question_id
    WHERE json_extract(q.metadata,'$.atlasPendingEdition')=i.required_hash
    AND q.metadata->>'$.contentHash'=i.required_hash`;

  return [`WITH items(${fields},required_hash) AS (VALUES `, select + conflict];
}
