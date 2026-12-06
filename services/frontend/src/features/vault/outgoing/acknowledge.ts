import type { Entry } from "~/features/notebook/database";
import { read, transaction } from "~/features/notebook/database";
import { database, ensureOwner } from "~/features/notebook/profile";
import type { Identity } from "~/features/vault/identity";
import { receive } from "~/features/vault/incoming";
import type { Envelope } from "~/features/vault/records";
import { unseal } from "~/features/vault/records";
import type { Prepared } from "./queue";

type Key = { collection: string; recordId: string };
export interface Receipt {
  applied: Key[];
  unchanged: Key[];
  conflicts: (Key & { server: Envelope | null })[];
}

function key(row: Key) {
  return JSON.stringify([row.collection, row.recordId]);
}

export async function acknowledge(
  identity: Identity,
  deviceId: string,
  batch: Prepared[],
  result: Receipt,
) {
  const accepted = new Set([...result.applied, ...result.unchanged].map(key));
  const conflicts = new Map<string, Entry | null>();

  for (const item of result.conflicts) {
    conflicts.set(
      key(item),
      item.server === null ? null : await unseal(identity, item.server),
    );
  }

  await transaction(await database(), ["meta", "records"], true, async (tx) => {
    await ensureOwner(tx, identity.vaultId);

    for (const { entry } of batch) {
      const conflict = conflicts.get(key(entry));

      if (conflict === null) {
        await retryMissing(tx.objectStore("records"), entry);
      } else if (conflict) {
        await receive(tx, conflict, deviceId);
      } else if (accepted.has(key(entry))) {
        await mark(tx.objectStore("records"), entry);
      } else {
        throw new Error("O servidor não confirmou a gravação.");
      }
    }
  });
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

async function mark(table: IDBObjectStore, entry: Entry) {
  const active: Entry = await read(table.get([entry.collection, entry.recordId]));

  if (!active?.dirty) {
    return;
  }

  const same =
    active.updatedAt === entry.updatedAt &&
    active.deletedAt === entry.deletedAt &&
    JSON.stringify(active.value) === JSON.stringify(entry.value);
  await read(
    table.put(
      same
        ? { ...entry, baseVersion: entry.version, dirty: false }
        : { ...active, baseVersion: entry.version, version: entry.version + 1 },
    ),
  );
}
