import { argon2id } from "@noble/hashes/argon2.js";

export function passwordHash(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = argon2id(password, salt, { m: 19456, t: 2, p: 1, dkLen: 32 });

  return ["", "argon2id", "v=19", "m=19456,t=2,p=1", base64(salt), base64(hash)].join(
    "$",
  );
}

export function verify(password: string, encoded: unknown) {
  if (typeof encoded !== "string" || password.length > 1024) {
    return false;
  }

  const pattern =
    /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([A-Za-z0-9+/=]+)\$([A-Za-z0-9+/=]+)$/;
  const match = encoded.match(pattern);

  if (!match) {
    return false;
  }

  const [, memory, time, threads, salt, digest] = match;
  const m = Number(memory),
    t = Number(time),
    p = Number(threads);

  if (!salt || !digest || m < 8 * p || m > 65536 || t < 1 || t > 12 || p < 1 || p > 8) {
    return false;
  }

  const expected = Uint8Array.from(atob(digest), (c) => c.charCodeAt(0));
  const raw = Uint8Array.from(atob(salt), (c) => c.charCodeAt(0));
  const hash = argon2id(password, raw, { m, t, p, dkLen: expected.length });
  const computed = new DataView(hash.buffer, hash.byteOffset, hash.byteLength);
  let difference = 0;

  for (const [index, byte] of expected.entries()) {
    difference |= computed.getUint8(index) ^ byte;
  }

  return difference === 0;
}

function base64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/=+$/u, "");
}
