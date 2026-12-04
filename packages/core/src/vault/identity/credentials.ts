import { encodeBase32, encodeBase64 } from "../encoding";
import { copySecret, digest } from "./keys";

const encoder = new TextEncoder();

export type VaultCredentials = {
  vaultId: string;
  authToken: string;
  authHash: string;
  recordsKey: Uint8Array;
};

export async function deriveVaultCredentials(
  key: Uint8Array,
): Promise<VaultCredentials> {
  const secret = copySecret(key);
  const input = encoder.encode(`atlas:vault:v1:${encodeBase32(secret)}`);
  const vaultId = encodeBase32(await digest(input)).slice(0, 26);

  const [auth, recordsKey] = await Promise.all([
    authentication(secret),
    records(secret, vaultId),
  ]);

  return { vaultId, ...auth, recordsKey };
}

async function authentication(secret: Uint8Array<ArrayBuffer>) {
  const algorithm = { name: "HMAC", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("raw", secret, algorithm, false, ["sign"]);
  const challenge = encoder.encode("atlas:sync:auth:v1");
  const signature = await crypto.subtle.sign("HMAC", key, challenge);

  const authToken = encodeBase64(new Uint8Array(signature));
  const fingerprint = await digest(encoder.encode(authToken));
  const authHash = Array.from(fingerprint, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

  return { authToken, authHash };
}

async function records(secret: Uint8Array<ArrayBuffer>, vaultId: string) {
  const algorithm = {
    name: "HKDF",
    hash: "SHA-256",
    salt: encoder.encode(vaultId),
    info: encoder.encode("atlas:sync:records:v1"),
  };
  const key = await crypto.subtle.importKey("raw", secret, "HKDF", false, [
    "deriveBits",
  ]);

  const material = await crypto.subtle.deriveBits(algorithm, key, 256);

  return new Uint8Array(material);
}
