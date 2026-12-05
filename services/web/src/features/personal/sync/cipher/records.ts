import type { Entry } from "../../state";
import { base64, unbase64 } from "./base";
import type { VaultKeys } from "./keys";

type Identity = Pick<
  Entry,
  "collection" | "recordId" | "deviceId" | "version" | "updatedAt"
>;

export type WireRecord = Identity & {
  deletedAt?: string | null;
  iv: string;
  ciphertext: string;
  serverUpdatedAt?: string;
  baseVersion?: number;
};

const text = new TextEncoder();

export async function encrypt(entry: Entry, keys: VaultKeys): Promise<WireRecord> {
  const { collection, recordId, deviceId, version, updatedAt, deletedAt } = entry;
  const identity = { collection, recordId, deviceId, version, updatedAt };
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const bytes = text.encode(JSON.stringify(entry.value ?? null));
  const cipher = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: associated(keys.vaultId, identity),
    },
    keys.recordKey,
    bytes,
  );

  return {
    ...identity,
    deletedAt,
    baseVersion: entry.remoteVersion,
    iv: base64(iv),
    ciphertext: base64(new Uint8Array(cipher)),
  };
}

export async function decrypt(record: WireRecord, keys: VaultKeys): Promise<Entry> {
  const {
    recordId,
    collection,
    updatedAt,
    deletedAt = null,
    deviceId,
    version,
  } = record;
  const plain = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: unbase64(record.iv),
      additionalData: associated(keys.vaultId, record),
    },
    keys.recordKey,
    unbase64(record.ciphertext),
  );
  const value: unknown = JSON.parse(
    new TextDecoder("utf-8", { fatal: true }).decode(plain),
  );

  return {
    owner: keys.vaultId,
    recordId,
    collection,
    updatedAt,
    deletedAt,
    deviceId,
    version,
    value,
    pending: false,
    remoteVersion: version,
  };
}

function associated(vaultId: string, record: Identity) {
  return text.encode(
    [
      vaultId,
      record.collection,
      record.recordId,
      record.version,
      record.updatedAt,
      record.deviceId,
    ].join("|"),
  );
}
