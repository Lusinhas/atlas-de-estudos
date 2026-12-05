import { type Database, fields, type Profile, requireVault } from "../database";
import { Collection } from "./collection";
import { rememberDeletedCopy } from "./copies";

export async function attach(
  db: Database,
  device: Profile,
  vaultId: string,
  phrase: string,
) {
  const pages = new Collection(db);
  const meta = pages.meta;
  const createdAt = new Date().toISOString();

  if (await meta.get("vault")) {
    throw new Error("Este aparelho já está conectado a um cofre.");
  }

  await pages.select(vaultId, device.id);
  await meta.put({ key: "device", value: device });
  await meta.put({ key: "vault", value: { vaultId, phrase, createdAt } });
  await meta.put({ key: "sync", value: { cursor: null, lastSyncAt: null } });
  await pages.transaction.done;
}

export function unlink(db: Database, expected?: string) {
  return detach(db, expected, false);
}

export function unlinkDeletedVault(db: Database, id: string) {
  return detach(db, id, true);
}

async function detach(db: Database, expected: string | undefined, deleted: boolean) {
  const pages = new Collection(db);
  const meta = pages.meta;
  const vault = await meta.get("vault");
  const owner = fields(vault?.value).vaultId;

  if (deleted && expected !== undefined) {
    await rememberDeletedCopy(meta, expected);
  }

  if (expected !== undefined && owner !== expected) {
    await pages.transaction.done;
    requireVault(expected, vault);
  }

  if (typeof owner === "string") {
    await pages.disconnect(owner);
  }

  await meta.delete("vault");
  await meta.delete("sync");
  await pages.transaction.done;
}
