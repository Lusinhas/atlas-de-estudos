const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const utf8 = new TextEncoder();

export class InvalidPhrase extends Error {}

export function base32(bytes: Uint8Array) {
  let bits = "";

  for (const byte of bytes) {
    bits += byte.toString(2).padStart(8, "0");
  }

  return (bits.match(/.{1,5}/g) ?? [])
    .map((group) => alphabet[Number.parseInt(group.padEnd(5, "0"), 2)])
    .join("");
}

export function from32(input: string) {
  const bits = Array.from(input, (letter) => {
    const n = alphabet.indexOf(letter);

    if (n < 0) {
      throw new InvalidPhrase("Frase de sincronização inválida.");
    }

    return n.toString(2).padStart(5, "0");
  }).join("");

  return Uint8Array.from(bits.match(/.{8}/g) ?? [], (group) =>
    Number.parseInt(group, 2),
  );
}

export function base64(bytes: ArrayBuffer | Uint8Array) {
  const chars = Array.from(new Uint8Array(bytes as ArrayBuffer), (n) =>
    String.fromCharCode(n),
  ).join("");

  return btoa(chars).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function from64(value: string) {
  const decoded = atob(value.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0));
}

export async function hash(data: BufferSource) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", data));
}
