import { type Context, integer, json, now, rows } from "../../../runtime";
import { authorize, vaultId } from "../../account/access";
import { decode, encode, pullParams } from "./cursor";
import { fields } from "./projection";

const cursorOrder = "server_updated_at,record_id,collection";
const pageBudget = 8 * 1024 * 1024;
const jsonEscapeFactor = 6;
const recordJsonOverhead = 256;
const encodedBytes = `${recordJsonOverhead}+${jsonEscapeFactor}*(
  octet_length(collection)+octet_length(record_id)
  +octet_length(ciphertext)+octet_length(iv)+octet_length(updated_at)
  +coalesce(octet_length(deleted_at),0)+octet_length(device_id)
  +octet_length(server_updated_at))`;

export async function pull(ctx: Context, budget = pageBudget) {
  const query = await pullParams(ctx);
  const id = vaultId(query.get("cofreId") ?? query.get("vaultId"));

  await authorize(ctx, id);

  const limit = integer(query.get("limite") ?? query.get("limit"), 500, 1000);
  const next = decode(query.get("cursor"));
  const page = await readPage(ctx.env.DB, id, next, limit, budget);
  const last = page.at(-1);
  const records = page.map(({ more, ...record }) => record);
  const hasMore = Boolean(last?.more);

  let nextCursor = query.get("cursor");

  if (last) {
    const text = JSON.stringify([last.serverUpdatedAt, last.recordId, last.collection]);
    nextCursor = encode(text);
  }

  return json({ vaultId: id, records, nextCursor, hasMore, serverTime: now() });
}

function readPage(
  db: D1Database,
  id: string,
  next: string[],
  limit: number,
  budget: number,
) {
  const after = next.length ? `AND (${cursorOrder})>(?,?,?)` : "";

  return rows(
    db,
    `WITH candidates AS MATERIALIZED (
      SELECT rowid,${cursorOrder},${encodedBytes} AS bytes FROM vault_records
      WHERE vault_id=? ${after} ORDER BY ${cursorOrder} LIMIT ?
    ), ranked AS (
      SELECT rowid, row_number() OVER ordered AS position,
        sum(bytes) OVER ordered AS used, count(*) OVER () AS available
      FROM candidates WINDOW ordered AS (ORDER BY ${cursorOrder})
    )
    SELECT ${fields}, position<available AS more
    FROM ranked CROSS JOIN vault_records ON vault_records.rowid=ranked.rowid
    WHERE position<=? AND (used<=? OR position=1) ORDER BY position`,
    id,
    ...next,
    limit + 1,
    limit,
    budget,
  );
}
