import { type Context, Failure, type Row } from "../../../../../runtime";
import { audit } from "../../../../session";
import { resources } from "../../catalog";
import { questionChildren } from "./questions";
import { writeRows } from "./statements";

export async function saveRows(
  ctx: Context,
  user: string,
  name: keyof typeof resources,
  rows: Row[],
) {
  const db = ctx.env.DB;
  const { table, columns } = resources[name];
  const keys = JSON.stringify(rows.map((row) => row.id));
  const count = db
    .prepare(`SELECT count(*) AS n FROM ${table}
    WHERE id IN(SELECT value FROM json_each(?))`)
    .bind(keys);
  const statements: D1PreparedStatement[] = [count];

  for (const group of groups(rows)) {
    const fields = name === "assets" ? [...columns, "bucket", "object_key"] : columns;
    const records =
      name === "assets"
        ? group.map((row) => ({ ...row, bucket: ctx.env.R2_BUCKET ?? "atlas-assets" }))
        : group;
    statements.push(writeRows(db, table, fields, records, true));

    if (name === "questions") {
      statements.push(...questionChildren(db, group));
    }
  }

  statements.push(audit(ctx, user, "import", "package", `atlas:${name}`));

  try {
    const result = await db.batch<{ n: number }>(statements);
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

function* groups(rows: Row[]) {
  let buffer: Row[] = [];
  let size = 0;

  for (const row of rows) {
    const bytes = new TextEncoder().encode(JSON.stringify(row)).length;

    if (buffer.length && size + bytes > 500_000) {
      yield buffer;
      buffer = [];
      size = 0;
    }

    buffer.push(row);
    size += bytes;
  }

  if (buffer.length) {
    yield buffer;
  }
}
