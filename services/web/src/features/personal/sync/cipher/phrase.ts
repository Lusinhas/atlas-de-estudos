import { base32, unbase32 } from "./base";

const prefix = "ATLAS2";

function digest(value: BufferSource) {
  return crypto.subtle
    .digest("SHA-256", value)
    .then((result) => new Uint8Array(result));
}

export async function createPhrase() {
  const seed = crypto.getRandomValues(new Uint8Array(32));
  const checksum = await digest(seed);
  const payload = new Uint8Array(34);
  payload.set(seed);
  payload.set(checksum.subarray(0, 2), 32);
  const symbols = base32(payload).match(/.{1,5}/g) ?? [];

  return ["ATLAS1", ...symbols].join("-");
}

export async function readSeed(phrase: string) {
  const compact = phrase.toUpperCase().replace(/[\s-]/g, "");
  const version = compact.slice(0, 6);
  const expectedSize = version === prefix ? 63 : 61;

  if (!["ATLAS1", prefix].includes(version) || compact.length !== expectedSize) {
    throw new Error("Confira o formato da frase de sincronização.");
  }

  const payload = compact.slice(6).replaceAll("O", "0").replace(/[IL]/g, "1");

  if (version === "ATLAS1") {
    return legacySeed(payload);
  }

  const text = payload.slice(0, 52);
  const seed = unbase32(text);
  if (base32(seed) !== text) {
    throw new Error("A frase de sincronização é inválida.");
  }

  const checksum = base32(await digest(seed)).slice(0, 5);
  if (checksum !== payload.slice(52)) {
    throw new Error("Confira as letras e os números da frase de sincronização.");
  }

  return seed;
}

async function legacySeed(payload: string) {
  const bytes = unbase32(payload);
  const seed = bytes.slice(0, 32);
  const checksum = await digest(seed);

  if (
    bytes.length !== 34 ||
    base32(bytes) !== payload ||
    bytes[32] !== checksum[0] ||
    bytes[33] !== checksum[1]
  ) {
    throw new Error("Confira as letras e os números da frase de sincronização.");
  }

  return seed;
}
