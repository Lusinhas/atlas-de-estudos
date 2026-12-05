import type { Entry } from "~/features/notebook/local/database";
import { read, transaction } from "~/features/notebook/local/database";
import { database, ensureOwner } from "~/features/notebook/local/profile";
import { receive } from "~/features/notebook/vault/exchange/incoming";
import type { Envelope } from "~/features/notebook/vault/exchange/records";
import { unseal } from "~/features/notebook/vault/exchange/records";
import type { Identity } from "~/features/notebook/vault/identity";
import type { Prepared } from "./queue";

type Key = { collection: string; recordId: string };
export interface Receipt {
  applied: Key[];
  unchanged: Key[];
  conflicts: (Key & { server: Envelope })[];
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
  const conflicts = new Map<string, Entry>();

  for (const item of result.conflicts) {
    conflicts.set(key(item), await unseal(identity, item.server));
  }

  await transaction(await database(), ["meta", "records"], true, async (tx) => {
    await ensureOwner(tx, identity.vaultId);

    for (const { entry } of batch) {
      const conflict = conflicts.get(key(entry));

      if (conflict) {
        await receive(tx, conflict, deviceId);
      } else if (accepted.has(key(entry))) {
        await mark(tx.objectStore("records"), entry);
      } else {
        throw new Error("O servidor não confirmou a gravação.");
      }
    }
  });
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
