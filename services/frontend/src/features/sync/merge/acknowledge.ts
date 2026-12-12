import { incoming, type Receipt, type Remote, remoteId } from "~/features/sync/client";
import type { Entry } from "~/features/sync/database";
import { read, sameValue } from "~/features/sync/database";
import { receive } from "./receive";

export async function acknowledge(
  tx: IDBTransaction,
  batch: Entry[],
  receipt: Receipt,
  deviceId: string,
) {
  const applied = new Map(receipt.applied.map((item) => [item.id, item.version]));
  const conflicts = new Map(receipt.conflicts.map((item) => [item.id, item]));
  const table = tx.objectStore("records");

  for (const entry of batch) {
    const id = remoteId(entry);
    const conflict = conflicts.get(id);
    const version = applied.get(id);

    if (conflict) {
      await settle(tx, entry, conflict, deviceId);
    } else if (version !== undefined) {
      await mark(table, entry, version);
    } else {
      throw new Error("O servidor não confirmou a gravação.");
    }
  }
}

async function settle(
  tx: IDBTransaction,
  sent: Entry,
  server: Remote,
  deviceId: string,
) {
  if (server.version === 0 || (!server.payload && !server.deleted)) {
    await retryMissing(tx.objectStore("records"), sent);
    return;
  }

  await receive(tx, incoming(server), deviceId);
}

async function retryMissing(table: IDBObjectStore, sent: Entry) {
  const active: Entry | undefined = await read(
    table.get([sent.collection, sent.recordId]),
  );
  const base = sent.baseVersion ?? sent.version - 1;

  if (!active?.dirty || (active.baseVersion ?? active.version - 1) !== base) {
    return;
  }

  if (base === 0) {
    throw new Error("O servidor não confirmou a criação do registro.");
  }

  await read(table.put({ ...active, baseVersion: 0, version: 1 }));
}

async function mark(table: IDBObjectStore, sent: Entry, version: number) {
  const active: Entry | undefined = await read(
    table.get([sent.collection, sent.recordId]),
  );

  if (!active?.dirty) {
    return;
  }

  const unchanged =
    active.updatedAt === sent.updatedAt &&
    active.deletedAt === sent.deletedAt &&
    sameValue(active.value, sent.value);
  const settled = { ...sent, version, baseVersion: version, dirty: false };
  const pending = { ...active, baseVersion: version, version: version + 1 };

  await read(table.put(unchanged ? settled : pending));
}
