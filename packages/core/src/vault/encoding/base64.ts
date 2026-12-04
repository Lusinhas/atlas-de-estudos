export function encodeBase64(bytes: Uint8Array): string {
  const pieces: string[] = [];

  for (let offset = 0; offset < bytes.length; offset += 8192) {
    const chunk = bytes.subarray(offset, offset + 8192);

    pieces.push(String.fromCharCode(...chunk));
  }

  const base64 = btoa(pieces.join(""));

  return base64.replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

export function decodeBase64(encoded: string): Uint8Array<ArrayBuffer> {
  if (!/^[\w-]+$/.test(encoded)) {
    throw new Error("Registro cifrado inválido.");
  }

  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < bytes.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}
