import type { Entry, Fields } from "~/features/notebook/local/database";
import type { Identity } from "~/features/notebook/vault/identity";
import { base64, from64, utf8 } from "~/features/notebook/vault/identity";

export type Envelope = Pick<
  Entry,
  "collection" | "recordId" | "version" | "deviceId" | "updatedAt" | "deletedAt"
> & { iv: string; ciphertext: string; baseVersion?: number };

function context(id: string, row: Envelope | Entry) {
  return utf8.encode(
    [id, row.collection, row.recordId, row.version, row.updatedAt, row.deviceId].join(
      "|",
    ),
  );
}

export async function seal(identity: Identity, row: Entry): Promise<Envelope> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const algorithm = {
    name: "AES-GCM",
    iv,
    additionalData: context(identity.vaultId, row),
  };
  const serialized = utf8.encode(JSON.stringify(row.value));
  const encrypted = await crypto.subtle.encrypt(algorithm, identity.key, serialized);
  const { collection, recordId, version, deviceId, updatedAt, deletedAt } = row;

  return {
    collection,
    recordId,
    version,
    deviceId,
    updatedAt,
    deletedAt,
    iv: base64(iv),
    ciphertext: base64(encrypted),
    baseVersion: row.baseVersion ?? Math.max(0, version - 1),
  };
}

export async function unseal(identity: Identity, row: Envelope): Promise<Entry> {
  const decrypted = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: from64(row.iv),
      additionalData: context(identity.vaultId, row),
    },
    identity.key,
    from64(row.ciphertext),
  );
  const value: Fields = JSON.parse(new TextDecoder().decode(decrypted)) ?? {};
  const { collection, recordId, version, deviceId, updatedAt, deletedAt } = row;

  return {
    collection,
    recordId,
    version,
    deviceId,
    updatedAt,
    deletedAt,
    value,
    dirty: false,
  };
}
