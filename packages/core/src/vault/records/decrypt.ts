import { decodeBase64 } from "../encoding";
import { type Access, aesKey, parameters } from "./parameters";
import type { EncryptedRecord } from "./schema";

type EncryptedInput = Access & { record: EncryptedRecord };

export async function decryptSyncRecord<T = unknown>(
  input: EncryptedInput,
): Promise<T> {
  const { record, vaultId, recordsKey } = input;
  const iv = decodeBase64(record.iv);

  if (iv.length !== 12) {
    throw new Error("Registro cifrado inválido.");
  }

  const algorithm = parameters(vaultId, record, iv);
  const ciphertext = decodeBase64(record.ciphertext);
  const key = await aesKey(recordsKey, "decrypt");
  const plaintext = await crypto.subtle.decrypt(algorithm, key, ciphertext);

  const json = new TextDecoder("utf-8", { fatal: true }).decode(plaintext);

  return JSON.parse(json) as T;
}
