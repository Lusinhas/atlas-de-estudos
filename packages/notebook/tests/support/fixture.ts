import "fake-indexeddb/auto";
import { encryptSyncRecord } from "@atlas/core";
import { localDevice, openNotebook, Records } from "../../src/local";
import { prepare, RemoteVault, type Session } from "../../src/sync";

export const stamp = "2024-01-09T12:00:00.000Z";

export async function fixture(): Promise<Session> {
  const db = await openNotebook(crypto.randomUUID());
  const device = await localDevice(db);
  const { credentials, phrase } = await prepare();

  await db.put("meta", {
    key: "vault",
    value: { vaultId: credentials.vaultId, phrase, createdAt: stamp },
  });

  return {
    db,
    credentials,
    device,
    records: new Records(db, credentials.vaultId),
    remote: new RemoteVault(credentials),
  };
}

export async function encrypted(session: Session, recordId: string, value: unknown) {
  const record = await encryptSyncRecord({
    ...session.credentials,
    recordId,
    collection: "note",
    deviceId: "outro-aparelho",
    version: 8,
    updatedAt: stamp,
    deletedAt: value === null ? stamp : null,
    value,
  });

  return { ...record, serverUpdatedAt: stamp };
}

export function first<T>(rows: T[]): T {
  const row = rows[0];

  if (row === undefined) {
    throw new Error("Registro ausente no teste.");
  }

  return row;
}
