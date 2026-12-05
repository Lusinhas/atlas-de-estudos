import { base32, base64 } from "./base";
import { readSeed } from "./phrase";

const encoder = new TextEncoder();

export type VaultKeys = {
  vaultId: string;
  authToken: string;
  authHash: string;
  recordKey: CryptoKey;
};

function digest(value: BufferSource) {
  return crypto.subtle
    .digest("SHA-256", value)
    .then((result) => new Uint8Array(result));
}

export async function phraseKeys(phrase: string): Promise<VaultKeys> {
  const seed = await readSeed(phrase);
  const text = base32(seed);

  return deriveKeys(seed, text);
}

async function deriveKeys(
  seed: Uint8Array<ArrayBuffer>,
  text: string,
): Promise<VaultKeys> {
  const vaultId = base32(await digest(encoder.encode(`atlas:vault:v1:${text}`))).slice(
    0,
    26,
  );
  const auth = await crypto.subtle.importKey(
    "raw",
    seed,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const token = await crypto.subtle.sign(
    "HMAC",
    auth,
    encoder.encode("atlas:sync:auth:v1"),
  );
  const authToken = base64(new Uint8Array(token));
  const authHash = Array.from(await digest(encoder.encode(authToken)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  const inputKey = await crypto.subtle.importKey("raw", seed, "HKDF", false, [
    "deriveKey",
  ]);
  const recordKey = await crypto.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: encoder.encode(vaultId),
      info: encoder.encode("atlas:sync:records:v1"),
    },
    inputKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );

  return { vaultId, authToken, authHash, recordKey };
}
