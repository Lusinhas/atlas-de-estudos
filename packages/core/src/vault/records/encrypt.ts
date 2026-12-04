import { encodeBase64 } from "../encoding";
import { type Access, aesKey, type Header, parameters } from "./parameters";
import type { EncryptedRecord } from "./schema";

type RecordInput = Access & Header & { value: unknown };

export async function encryptSyncRecord(input: RecordInput): Promise<EncryptedRecord> {
  const header: Header = {
    collection: input.collection,
    recordId: input.recordId,
    deviceId: input.deviceId,
    version: input.version,
    updatedAt: input.updatedAt,
    deletedAt: input.deletedAt ?? null,
  };
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const algorithm = parameters(input.vaultId, header, iv);
  const data = plaintext(input.value);
  const key = await aesKey(input.recordsKey, "encrypt");

  const encrypted = await crypto.subtle.encrypt(algorithm, key, data);

  return {
    ...header,
    iv: encodeBase64(iv),
    ciphertext: encodeBase64(new Uint8Array(encrypted)),
  };
}

function plaintext(value: unknown) {
  const serialized = JSON.stringify(value ?? null);

  if (serialized === undefined) {
    throw new Error("Conteúdo de sincronização inválido.");
  }

  return new TextEncoder().encode(serialized);
}
