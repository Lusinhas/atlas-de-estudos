import { syncPushSchema } from "@atlas/core";
import { body, type Context, integer, invalid, json, now, rows } from "../../runtime";
import { authorize, vaultId } from "../account/access";
import { decode, encode, pullParams } from "./cursor";
import { fields, store } from "./ledger";

export async function push(ctx: Context) {
  const data = await body(ctx.request, 8 * 1024 * 1024);
  const id = vaultId(data.cofreId ?? data.vaultId);

  await authorize(ctx, id);

  const parsed = syncPushSchema.safeParse({
    vaultId: id,
    deviceId: data.aparelhoId ?? data.deviceId,
    records: data.registros ?? data.records,
  });

  if (!parsed.success) {
    invalid();
  }

  const { deviceId, records } = parsed.data;
  const keys = records.map((row) => JSON.stringify([row.collection, row.recordId]));

  if (
    keys.length !== new Set(keys).size ||
    records.some((row) => row.deviceId !== deviceId)
  ) {
    invalid();
  }

  const report = await store(ctx.env.DB, id, deviceId, records);

  return json({ vaultId: id, ...report, serverTime: now() });
}

export async function pull(ctx: Context) {
  const query = await pullParams(ctx);
  const id = vaultId(query.get("cofreId") ?? query.get("vaultId"));

  await authorize(ctx, id);

  const limit = integer(query.get("limite") ?? query.get("limit"), 500, 1000);
  const next = decode(query.get("cursor"));
  const order = "server_updated_at,record_id,collection";
  const after = next.length ? `AND (${order})>(?,?,?)` : "";
  const records = await rows(
    ctx.env.DB,
    `SELECT ${fields} FROM vault_records
    WHERE vault_id=? ${after} ORDER BY ${order} LIMIT ?`,
    id,
    ...next,
    limit + 1,
  );
  const hasMore = records.length > limit;
  const items = records.slice(0, limit);
  const last = items.at(-1);

  let nextCursor = query.get("cursor");

  if (last) {
    const text = JSON.stringify([last.serverUpdatedAt, last.recordId, last.collection]);
    nextCursor = encode(text);
  }

  return json({ vaultId: id, records: items, nextCursor, hasMore, serverTime: now() });
}
