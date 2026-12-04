import {
  decryptSyncRecord,
  type EncryptedRecord,
  type VaultCredentials,
} from "@atlas/core";
import type { Database, Profile, RecordRow, Records } from "../../local";
import type { RemoteVault } from "../network";

export interface Session {
  records: Records;
  remote: RemoteVault;
  db: Database;
  credentials: VaultCredentials;
  device: Profile;
}

export async function decode(
  credentials: VaultCredentials,
  record: EncryptedRecord,
): Promise<RecordRow> {
  const value = await decryptSyncRecord({ ...credentials, record });
  const deletedAt = record.deletedAt ?? null;

  if ((deletedAt !== null) !== (value === null)) {
    throw new Error("O conteúdo cifrado diverge do estado de exclusão.");
  }

  return {
    collection: record.collection,
    recordId: record.recordId,
    deviceId: record.deviceId,
    version: record.version,
    updatedAt: record.updatedAt,
    deletedAt,
    dirty: false,
    value,
  };
}

export function verifyVault(expected: string, received: string) {
  if (expected !== received) {
    throw new Error("Resposta de sincronização incompatível com este cofre.");
  }
}
