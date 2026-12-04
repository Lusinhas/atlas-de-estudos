import { references } from "../../../media/references";
import type { Row } from "../../../runtime";

const parents = {
  courseId: "courses",
  examId: "exams",
  institutionId: "institutions",
  moduleId: "modules",
  parentId: "subjects",
  subjectId: "subjects",
  topicId: "subjects",
  assetId: "assets",
  coverAssetId: "assets",
  questionId: "questions",
};

export function identity(id: string, rows: Row[]) {
  const clauses: string[] = [];
  const args: string[] = [];

  for (const [table, ids] of linkedRows(rows)) {
    clauses.push(`NOT EXISTS (
      SELECT 1 FROM json_each(?) ref
      WHERE NOT EXISTS (SELECT 1 FROM ${table} target WHERE target.id=ref.value)
    )`);
    args.push(JSON.stringify([...ids]));
  }

  const documents = rows.flatMap((row) => [
    row.content,
    row.context,
    row.statement,
    row.parts,
    row.steps,
  ]);
  const assets = references(documents);

  if (assets.length) {
    clauses.push(`NOT EXISTS (
      SELECT 1 FROM json_each(?) ref WHERE NOT EXISTS (
        SELECT 1 FROM assets target WHERE target.key=ref.value OR target.id=ref.value
      )
    )`);
    args.push(JSON.stringify(assets));
  }

  const sql = clauses.length ? `CASE WHEN ${clauses.join(" AND ")} THEN ? END` : "?";

  return { sql, args: [...args, id] };
}

function linkedRows(rows: Row[]) {
  const tables = new Map<string, Set<string>>();

  for (const row of rows) {
    for (const [field, table] of Object.entries(parents)) {
      const value = row[field];

      if (typeof value !== "string") {
        continue;
      }

      const ids = tables.get(table) ?? new Set<string>();

      ids.add(value);
      tables.set(table, ids);
    }
  }

  return tables;
}
