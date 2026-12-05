const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function base32(bytes: Uint8Array) {
  let output = "";
  let count = 0;
  let pending = 0;

  for (const byte of bytes) {
    pending = (pending << 8) | byte;
    count += 8;

    while (count >= 5) {
      count -= 5;
      output += alphabet[(pending >> count) & 31];
    }
  }

  if (count > 0) {
    output += alphabet[(pending << (5 - count)) & 31];
  }

  return output;
}

export function unbase32(text: string) {
  const bytes = new Uint8Array(Math.floor((text.length * 5) / 8));
  let pending = 0;
  let count = 0;
  let index = 0;

  for (const character of text) {
    const value = alphabet.indexOf(character);
    if (value < 0) {
      throw new Error("A frase contém caracteres inválidos.");
    }
    pending = (pending << 5) | value;
    count += 5;

    if (count >= 8) {
      count -= 8;
      bytes[index++] = (pending >> count) & 255;
    }
  }

  return bytes;
}

export function base64(bytes: Uint8Array) {
  let binary = "";

  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }

  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function unbase64(text: string) {
  const padded = text.padEnd(Math.ceil(text.length / 4) * 4, "=");

  return Uint8Array.from(
    atob(padded.replaceAll("-", "+").replaceAll("_", "/")),
    (value) => value.charCodeAt(0),
  );
}
