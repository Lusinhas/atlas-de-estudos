import { copySecret } from "../identity/keys";
import type { EncryptedRecord } from "./schema";

export type Header = Omit<EncryptedRecord, "iv" | "ciphertext">;
export type Access = {
  vaultId: string;
  recordsKey: Uint8Array;
};

export function parameters(
  vaultId: string,
  header: Header,
  iv: Uint8Array<ArrayBuffer>,
): AesGcmParams {
  const fields = [
    vaultId,
    header.collection,
    header.recordId,
    header.version,
    header.updatedAt,
    header.deviceId,
  ];
  const additionalData = new TextEncoder().encode(fields.join("|"));

  return { name: "AES-GCM", iv, additionalData, tagLength: 128 };
}

export function aesKey(material: Uint8Array, usage: "encrypt" | "decrypt") {
  const secret = copySecret(material);

  return crypto.subtle.importKey("raw", secret, "AES-GCM", false, [usage]);
}
