import { type Context, Failure, type Row } from "../../../../../runtime";
import { type ObjectUpload, publishObjects } from "../../../../objects";
import { audit } from "../../../../session";
import { resources } from "../../catalog";
import { subjectTreeGuard } from "../validation";
import { questionChildren } from "./questions";
import { writeRows } from "./statements";

export async function saveRows(
  ctx: Context,
  user: string,
  name: keyof typeof resources,
  rows: Row[],
  uploads: ObjectUpload[] = [],
) {
  const db = ctx.env.DB;
  const { table, columns } = resources[name];
  const keys = JSON.stringify(rows.map((row) => row.id));
  const count = db
    .prepare(`SELECT count(*) AS n FROM ${table}
    WHERE id IN(SELECT value FROM json_each(?))`)
    .bind(keys);
  const statements: D1PreparedStatement[] = [count];

  const fields = name === "assets" ? [...columns, "bucket", "object_key"] : columns;
  const records =
    name === "assets"
      ? rows.map((row) => ({ ...row, bucket: ctx.env.R2_BUCKET ?? "atlas-assets" }))
      : rows;
  statements.push(...writeRows(db, table, fields, records, true));

  if (name === "questions") {
    statements.push(...questionChildren(db, rows));
  }

  if (name === "subjects") {
    statements.push(subjectTreeGuard(db, keys));
  }

  statements.push(audit(ctx, user, "import", "package", `atlas:${name}`));

  try {
    const result = await publishObjects<{ n: number }>(ctx.env, uploads, statements);
    const updated = result[0]?.results[0]?.n ?? 0;

    return { created: rows.length - updated, updated };
  } catch (error) {
    if (String(error).includes("constraint")) {
      throw new Failure(
        409,
        "IMPORT_CONFLICT",
        "Referência ausente ou identificador em conflito. Importe as partes em ordem.",
      );
    }

    throw error;
  }
}
