import { localCopies } from "../accounts";
import {
  type Database,
  localDevice,
  parseCheckpoint,
  parseVault,
  readProfile,
} from "../database";
import { activeOwner } from "../revisions";

export async function readNotebook(db: Database) {
  const snapshot = await read(db);

  if (snapshot) {
    return snapshot;
  }

  await localDevice(db);
  const initialized = await read(db);

  if (!initialized) {
    throw new Error("O perfil deste aparelho mudou durante a leitura.");
  }

  return initialized;
}

async function read(db: Database) {
  const tx = db.transaction(["meta", "records", "archives"]);
  const meta = tx.objectStore("meta");
  const profile = readProfile(await meta.get("device"));

  if (!profile) {
    return undefined;
  }

  const linked = meta.get("vault");
  const [rows, member, sync, owner] = await Promise.all([
    tx.objectStore("records").getAll(),
    linked,
    meta.get("sync"),
    activeOwner(meta, linked),
  ]);
  const vaultId = parseVault(member)?.vaultId ?? null;

  return {
    rows,
    owner,
    deviceId: profile.id,
    vaultId,
    lastSyncAt: parseCheckpoint(sync).lastSyncAt,
    localNotebooks: vaultId ? [] : await localCopies(tx, owner),
  };
}
