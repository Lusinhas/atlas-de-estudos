const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function encodeBase32(bytes: Uint8Array): string {
  const output: string[] = [];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  for (let bit = 0; bit < bytes.length * 8; bit += 5) {
    const index = bit >>> 3;
    const pair = (view.getUint8(index) << 8) | (bytes[index + 1] ?? 0);
    const digit = (pair >>> (11 - (bit % 8))) & 31;

    output.push(alphabet.charAt(digit));
  }

  return output.join("");
}

export function decodePhraseBody(
  body: string,
  bytes: 32 | 34 = 34,
): Uint8Array<ArrayBuffer> {
  if (body.length !== Math.ceil((bytes * 8) / 5)) {
    throw new Error("Frase de sincronização incompleta.");
  }

  const result = new Uint8Array(bytes);
  let remainder = 0;
  let length = 0;
  let offset = 0;

  for (const character of body) {
    const digit = alphabet.indexOf(character);

    if (digit < 0) {
      throw new Error("Frase de sincronização inválida.");
    }

    remainder = (remainder << 5) | digit;
    length += 5;

    if (length < 8) {
      continue;
    }

    length -= 8;
    result[offset++] = remainder >>> length;
    remainder &= (1 << length) - 1;
  }

  if (remainder !== 0) {
    throw new Error("Frase de sincronização inválida.");
  }

  return result;
}
