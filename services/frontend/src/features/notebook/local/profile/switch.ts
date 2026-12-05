import type { Device, Entry, Vault } from "~/features/notebook/local/database";
import { read, transaction } from "~/features/notebook/local/database";
import { announceOwner } from "./events";
import { adoptOwner, database, ensureOwner } from "./state";

export async function changeOwner(
  expected: string,
  vault?: Vault,
  device?: Device,
  adopt = false,
) {
  const db = await database();
  await transaction(db, ["meta", "records", "archives"], true, async (tx) => {
    const current = await ensureOwner(tx, expected);
    const next = vault?.vaultId ?? "offline";

    if (next !== current.owner) {
      const records = tx.objectStore("records");
      const archive = tx.objectStore("archives");
      const rows: Entry[] = await read(records.getAll());

      for (const row of rows) {
        archive.put({ ...row, owner: current.owner });
      }

      await read(records.clear());

      const restored = await read(archive.index("owner").getAll(next));

      if (adopt && current.owner === "offline" && !restored.length) {
        for (const row of rows) {
          records.put({ ...row, dirty: true, version: 1, baseVersion: 0 });
        }
      }

      for (const row of restored) {
        records.put(row);
        archive.delete([next, row.collection, row.recordId]);
      }
    }

    const meta = tx.objectStore("meta");

    meta.put({ key: "owner", value: next });
    meta.delete("sync");

    if (vault && device) {
      meta.put({ key: "vault", value: vault });
      meta.put({ key: "device", value: device });
    } else {
      meta.delete("vault");
    }
  });

  const next = vault?.vaultId ?? "offline";
  adoptOwner(next);

  if (next !== expected) {
    announceOwner(next);
  }
}
