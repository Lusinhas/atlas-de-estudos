import { syncPushSchema } from "@atlas/core";
import { body, type Context, invalid } from "../../../runtime";
import { authorize, vaultId } from "../../account/access";
import { store } from "./ledger";
import { pushResponse } from "./stream";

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

  const session = ctx.env.DB.withSession("first-primary");
  const report = await store(session, id, deviceId, records);

  return pushResponse(session, id, deviceId, report);
}
