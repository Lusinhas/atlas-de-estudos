import type { Entry } from "~/features/notebook/database";
import { read } from "~/features/notebook/database";
import { incoming, type Receipt, type Remote, remoteId } from "./client";

export async function receive(tx: IDBTransaction, next: Entry, deviceId: string) {
  const table = tx.objectStore("records");
  const prior: Entry | undefined = await read(
    table.get([next.collection, next.recordId]),
  );

  if (prior && !prior.dirty && prior.version >= next.version) {
    return false;
  }

  if (prior?.dirty) {
    if ((prior.baseVersion ?? prior.version - 1) >= next.version) {
      return false;
    }

    if (!same(prior, next)) {
      await read(table.add(copy(prior, deviceId)));
    }
  }

  await read(table.put(next));

  return true;
}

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
    JSON.stringify(active.value) === JSON.stringify(sent.value);
  const settled = { ...sent, version, baseVersion: version, dirty: false };
  const pending = { ...active, baseVersion: version, version: version + 1 };

  await read(table.put(unchanged ? settled : pending));
}

function copy(prior: Entry, deviceId: string): Entry {
  return {
    ...prior,
    recordId: `${prior.recordId.slice(0, 100)}-copia-${crypto.randomUUID()}`,
    dirty: true,
    version: 1,
    baseVersion: 0,
    deviceId,
  };
}

function same(left: Entry, right: Entry) {
  return (
    left.deviceId === right.deviceId &&
    left.updatedAt === right.updatedAt &&
    left.deletedAt === right.deletedAt &&
    JSON.stringify(left.value) === JSON.stringify(right.value)
  );
}
