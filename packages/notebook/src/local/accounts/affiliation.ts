import { type Database, fields, type Profile, requireVault } from "../database";
import { Collection } from "./collection";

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

export async function unlink(db: Database, expected?: string) {
  const pages = new Collection(db);
  const meta = pages.meta;
  const vault = await meta.get("vault");

  if (expected !== undefined) {
    requireVault(expected, vault);
  }

  const owner = fields(vault?.value).vaultId;

  if (typeof owner === "string") {
    await pages.disconnect(owner);
  }

  await meta.delete("vault");
  await meta.delete("sync");
  await pages.transaction.done;
}
