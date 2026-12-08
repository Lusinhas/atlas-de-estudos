import type { Entry, Fields } from "~/features/notebook/database";
import { read, transaction } from "~/features/notebook/database";
import { scheduleSync } from "~/features/notebook/live";
import { account, active, database } from "~/features/notebook/profile";

export type Change = (previous: Fields) => Fields | null;

export async function update(
  collection: string,
  recordId: string,
  change: Change,
  expectedOwner?: string,
) {
  if (!account()) {
    return;
  }

  const db = await database();
  await transaction(db, ["meta", "records"], true, async (tx) => {
    const { device, owner } = await active(tx);

    if (expectedOwner !== undefined && expectedOwner !== owner) {
      throw new Error("O caderno ativo mudou. Reabra esta página.");
    }

    const table = tx.objectStore("records");
    const prior: Entry | undefined = await read(table.get([collection, recordId]));

    await read(table.put(revise(collection, recordId, prior, change, device.id)));
  });
  window.dispatchEvent(new Event("atlas-notebook"));
  scheduleSync();
}

function revise(
  collection: string,
  recordId: string,
  prior: Entry | undefined,
  change: Change,
  deviceId: string,
): Entry {
  const value = change(prior?.value ?? {});
  const now = new Date().toISOString();
  const baseVersion = prior?.dirty
    ? (prior.baseVersion ?? Math.max(0, prior.version - 1))
    : (prior?.version ?? 0);

  return {
    collection,
    recordId,
    value: value ?? prior?.value ?? {},
    deviceId,
    updatedAt: now,
    deletedAt: value ? null : now,
    dirty: true,
    version: baseVersion + 1,
    baseVersion,
  };
}

export async function saveRecord(collection: string, id: string, fields: Fields) {
  await update(collection, id, () => fields);
}
