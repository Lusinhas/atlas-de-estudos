import type { Entry } from "~/features/sync/database";
import { read, sameValue } from "~/features/sync/database";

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
    sameValue(left.value, right.value)
  );
}
