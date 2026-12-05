import { base32, base64, hash, utf8 } from "./encoding";
import { decodePhrase } from "./phrase";

export async function derive(phrase: string) {
  const seed = await decodePhrase(phrase);
  const digest = await hash(utf8.encode(`atlas:vault:v1:${base32(seed)}`));
  const vaultId = base32(digest).slice(0, 26);
  const signing = await crypto.subtle.importKey(
    "raw",
    seed,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    signing,
    utf8.encode("atlas:sync:auth:v1"),
  );
  const token = base64(signature);
  const authHash = Array.from(await hash(utf8.encode(token)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  const material = await crypto.subtle.importKey("raw", seed, "HKDF", false, [
    "deriveKey",
  ]);
  const key = await crypto.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: utf8.encode(vaultId),
      info: utf8.encode("atlas:sync:records:v1"),
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );

  return { vaultId, token, authHash, key };
}

export type Identity = Awaited<ReturnType<typeof derive>>;
