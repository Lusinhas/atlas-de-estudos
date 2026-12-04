import { batchLimit, blockSize, packedEntry } from "./plan";

const encode = new TextEncoder();

export class TarBatch {
  private readonly pieces: BlobPart[] = [];
  private size = blockSize * 2;

  add(name: string, contents: Blob) {
    const packed = packedEntry(contents.size);

    if (this.size + packed > batchLimit) {
      throw new Error("O lote excedeu 32 MiB. Baixe este volume individualmente.");
    }

    this.pieces.push(header(name, contents.size), contents);
    this.pieces.push(new Uint8Array(packed - blockSize - contents.size));
    this.size += packed;
  }

  finish() {
    return new Blob([...this.pieces, new Uint8Array(blockSize * 2)], {
      type: "application/x-tar",
    });
  }
}

function header(name: string, size: number) {
  const bytes = new Uint8Array(blockSize);
  const filename = encode.encode(name);

  if (!/^[a-zA-Z0-9._-]+$/u.test(name) || filename.length > 100) {
    throw new Error("Nome de volume inválido.");
  }

  bytes.set(filename);
  bytes.set(octal(0o644, 8), 100);
  bytes.set(octal(0, 8), 108);
  bytes.set(octal(0, 8), 116);
  bytes.set(octal(size, 12), 124);
  bytes.set(octal(0, 12), 136);
  bytes.fill(32, 148, 156);
  bytes[156] = 48;
  bytes.set(encode.encode("ustar\0" + "00"), 257);

  const sum = bytes.reduce((total, value) => total + value, 0);
  bytes.set(octal(sum, 7), 148);

  return bytes;
}

function octal(value: number, width: number) {
  return encode.encode(`${value.toString(8).padStart(width - 1, "0")}\0`);
}
