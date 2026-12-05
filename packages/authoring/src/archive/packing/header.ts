const encoder = new TextEncoder();
export const blockSize = 512;

export function tarHeader(path: string, bytes: number) {
  const [prefix, name] = nameFields(path);
  const header = new Uint8Array(blockSize);
  header.set(name, 0);
  octal(header, 100, 8, 0o600);
  octal(header, 108, 8, 0);
  octal(header, 116, 8, 0);
  octal(header, 124, 12, bytes);
  octal(header, 136, 12, 0);
  header.fill(32, 148, 156);
  header[156] = 48;
  header.set(encoder.encode("ustar\0" + "00"), 257);
  header.set(prefix, 345);

  const sum = header.reduce((total, byte) => total + byte, 0);
  header.set(encoder.encode(`${sum.toString(8).padStart(6, "0")}\0 `), 148);

  return header;
}

function nameFields(path: string): [Uint8Array, Uint8Array] {
  const parts = path.split("/");
  const bytes = encoder.encode(path);

  if (
    /[\\\p{Cc}]/u.test(path) ||
    parts.some((part) => !part || part === "." || part === "..")
  ) {
    throw new TypeError("Um caminho de arquivo do pacote é inválido.");
  }

  const empty = new Uint8Array();
  if (bytes.length <= 100) {
    return [empty, bytes];
  }

  for (let index = parts.length - 1; index > 0; index--) {
    const prefix = encoder.encode(parts.slice(0, index).join("/"));
    const name = encoder.encode(parts.slice(index).join("/"));

    if (prefix.length <= 155 && name.length <= 100) {
      return [prefix, name];
    }
  }

  throw new TypeError("Um caminho de arquivo do pacote excede o limite TAR.");
}

function octal(header: Uint8Array, offset: number, width: number, value: number) {
  header.set(encoder.encode(`${value.toString(8).padStart(width - 1, "0")}\0`), offset);
}
