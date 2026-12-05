import type { Entry } from "~/features/notebook/local/database";
import { read } from "~/features/notebook/local/database";

export async function receive(tx: IDBTransaction, incoming: Entry, deviceId: string) {
  const table = tx.objectStore("records");
  const key = [incoming.collection, incoming.recordId];
  const prior: Entry | undefined = await read(table.get(key));

  if (prior && !prior.dirty && prior.version >= incoming.version) {
    return;
  }

  if (prior?.dirty) {
    if ((prior.baseVersion ?? prior.version - 1) >= incoming.version) {
      return;
    }

    const same =
      prior.deviceId === incoming.deviceId &&
      prior.updatedAt === incoming.updatedAt &&
      prior.deletedAt === incoming.deletedAt &&
      JSON.stringify(prior.value) === JSON.stringify(incoming.value);

    if (!same) {
      const suffix = `-copia-${crypto.randomUUID()}`;
      await read(
        table.add({
          ...prior,
          recordId: prior.recordId.slice(0, 100) + suffix,
          dirty: true,
          version: 1,
          baseVersion: 0,
          deviceId,
        }),
      );
    }
  }

  await read(table.put(incoming));
}
