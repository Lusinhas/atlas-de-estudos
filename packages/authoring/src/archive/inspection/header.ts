const decoder = new TextDecoder();
const block = 512;
export const previewSize = 2 * block;

export function initialManifest(prefix: Uint8Array, numbered: boolean) {
  const header = prefix.subarray(0, block);

  if (
    header.length < block ||
    field(header, 0, 100) !== "manifest.json" ||
    field(header, 345, 500) !== ""
  ) {
    return;
  }

  const size = octal(header, 124, 136);
  const stored = octal(header, 148, 156);
  const checksum = header.reduce(
    (sum, byte, index) => sum + (index >= 148 && index < 156 ? 32 : byte),
    0,
  );

  if (checksum !== stored || size < 1 || (header[156] !== 0 && header[156] !== 48)) {
    throw new TypeError("O cabeçalho TAR do manifesto é inválido.");
  }

  if (size > block && !numbered) {
    return;
  }

  if (size > block || prefix.length < block + size) {
    throw new TypeError("O manifesto da parte está incompleto ou excede 512 bytes.");
  }

  return prefix.subarray(block, block + size);
}

function octal(header: Uint8Array, start: number, end: number) {
  const text = field(header, start, end).trim();

  if (!/^[0-7]+$/.test(text)) {
    throw new TypeError("Campo numérico inválido no cabeçalho TAR.");
  }

  return Number.parseInt(text, 8);
}

function field(header: Uint8Array, start: number, end: number) {
  const text = decoder.decode(header.subarray(start, end));
  const terminator = text.indexOf("\0");

  return terminator === -1 ? text : text.slice(0, terminator);
}
