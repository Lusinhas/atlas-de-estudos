import { base32, from32, hash, InvalidPhrase } from "./encoding";

export async function createPhrase(
  secret = crypto.getRandomValues(new Uint8Array(32)),
) {
  const bytes = new Uint8Array(34);

  bytes.set(secret);
  bytes.set((await hash(secret)).slice(0, 2), 32);

  return (
    "ATLAS1-" +
    base32(bytes)
      .match(/.{1,5}/g)
      ?.join("-")
  );
}

export async function decodePhrase(phrase: string) {
  const cleaned = phrase.toUpperCase().replace(/[\s-]/g, "");
  const version = cleaned.slice(0, 6);
  const word = cleaned.slice(6);
  const seed = from32(word).slice(0, 32);
  const canonical =
    version === "ATLAS2"
      ? base32(seed) + base32(await hash(seed)).slice(0, 5)
      : (await createPhrase(seed)).replaceAll("-", "").slice(6);

  if (
    !["ATLAS1", "ATLAS2"].includes(version) ||
    seed.length !== 32 ||
    canonical !== word
  ) {
    throw new InvalidPhrase("Confira a frase de sincronização completa.");
  }

  return seed;
}
