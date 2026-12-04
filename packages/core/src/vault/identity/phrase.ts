import { decodePhraseBody, encodeBase32 } from "../encoding";
import { copySecret, digest } from "./keys";

export async function formatSyncPhrase(key: Uint8Array): Promise<string> {
  const secret = copySecret(key);
  const checksum = await digest(secret);
  const payload = Uint8Array.from([...secret, ...checksum.subarray(0, 2)]);

  const groups = encodeBase32(payload).replace(/(.{5})(?=.)/g, "$1-");

  return `ATLAS1-${groups}`;
}

export async function parseSyncPhrase(
  phrase: string,
): Promise<Uint8Array<ArrayBuffer>> {
  const body = phrase
    .trim()
    .toUpperCase()
    .replace(/^ATLAS1/, "")
    .replace(/[^A-Z0-9]/g, "")
    .replace(/[IL]/g, "1")
    .replace(/O/g, "0");

  const payload = decodePhraseBody(body);
  const secret = payload.slice(0, 32);
  const checksum = await digest(secret);

  if (payload[32] !== checksum[0] || payload[33] !== checksum[1]) {
    throw new Error("Frase de sincronização inválida.");
  }

  return secret;
}
