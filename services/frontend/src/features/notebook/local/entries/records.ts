import type { Entry, Fields } from "~/features/notebook/local/database";
import { read, transaction } from "~/features/notebook/local/database";
import { active, database } from "~/features/notebook/local/profile";

export async function snapshot(): Promise<{ owner: string; rows: Entry[] }> {
  const db = await database();
  return transaction(db, ["meta", "records"], false, async (tx) => {
    const { owner } = await active(tx);
    const rows = await read(tx.objectStore("records").getAll());

    return { owner, rows };
  });
}

export async function entries() {
  return (await snapshot()).rows;
}

export type Change = (previous: Fields) => Fields | null;

export async function update(
  collection: string,
  recordId: string,
  change: Change,
  expectedOwner?: string,
) {
  const db = await database();
  await transaction(db, ["meta", "records"], true, async (tx) => {
    const { device, owner } = await active(tx);

    if (expectedOwner !== undefined && expectedOwner !== owner) {
      throw new Error("O caderno ativo mudou. Reabra esta página.");
    }

    const table = tx.objectStore("records");
    const prior: Entry | undefined = await read(table.get([collection, recordId]));
    const value = change(prior?.value ?? {});
    const now = new Date().toISOString();
    const baseVersion = prior?.dirty
      ? (prior.baseVersion ?? Math.max(0, prior.version - 1))
      : (prior?.version ?? 0);
    const entry: Entry = {
      collection,
      recordId,
      value: value ?? prior?.value ?? {},
      deviceId: device.id,
      updatedAt: now,
      deletedAt: value ? null : now,
      dirty: true,
      version: baseVersion + 1,
      baseVersion,
    };
    await read(table.put(entry));
  });
  window.dispatchEvent(new Event("atlas-notebook"));
}

export async function findEntry(
  collection: string,
  ids: string[],
  field?: string,
  match?: string,
) {
  return transaction(await database(), ["meta", "records"], false, async (tx) => {
    await active(tx);

    const table = tx.objectStore("records");

    for (const id of ids) {
      const row: Entry | undefined = await read(table.get([collection, id]));

      if (row && !row.deletedAt) {
        return row;
      }
    }

    if (field && match) {
      const rows: Entry[] = await read(table.index("by-collection").getAll(collection));
      return rows.find((row) => !row.deletedAt && row.value[field] === match);
    }
  });
}

export async function readRecord(collection: string, id: string) {
  return (await findEntry(collection, [id]))?.value;
}

export async function saveRecord(collection: string, id: string, fields: Fields) {
  await update(collection, id, () => fields);
}

export async function listRecords(collection: string) {
  return (await entries())
    .filter((row) => !row.deletedAt && row.collection === collection)
    .map((row) => ({ id: row.recordId, value: row.value }));
}
