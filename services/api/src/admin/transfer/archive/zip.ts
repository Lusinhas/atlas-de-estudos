import { invalid } from "../../../runtime";
import { decode, type Entries, entry, inflate, size } from "./entries";

export async function unzip(data: Uint8Array<ArrayBuffer>) {
  const files: Entries = new Map();
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let tail = data.length - 22;

  while (tail >= 0 && view.getUint32(tail, true) !== 0x06054b50) {
    tail--;
  }

  if (tail < 0) {
    invalid("Diretório ZIP inválido.");
  }

  let offset = view.getUint32(tail + 16, true);
  const count = view.getUint16(tail + 10, true);

  if (count > 3000 || view.getUint16(tail + 4, true) !== 0) {
    invalid();
  }

  let sum = 0;

  for (let i = 0; i < count; i++) {
    const u16 = (n: number) => view.getUint16(offset + n, true);
    const u32 = (n: number) => view.getUint32(offset + n, true);

    if (offset + 46 > tail || u32(0) !== 0x02014b50 || u16(8) & 1) {
      invalid("Entrada ZIP inválida.");
    }

    const method = u16(10),
      compressed = u32(20),
      length = u32(24);
    const nameLength = u16(28),
      local = u32(42);
    const mode = (u32(38) >>> 16) & 0xf000;
    const path = decode.decode(data.subarray(offset + 46, offset + 46 + nameLength));

    offset += 46 + nameLength + u16(30) + u16(32);

    if (path.endsWith("/") && (mode === 0 || mode === 0x4000)) {
      continue;
    }

    sum += length;
    size(sum);

    if (
      (mode && mode !== 0x8000) ||
      ![0, 8].includes(method) ||
      local + 30 > tail ||
      view.getUint32(local, true) !== 0x04034b50 ||
      length > Math.max(65536, compressed * 200)
    ) {
      invalid("Entrada ZIP não permitida.");
    }

    const start =
      local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);

    if (start + compressed > tail) {
      invalid();
    }

    const raw = data.subarray(start, start + compressed);
    const output = method === 0 ? raw : await inflate(raw, "deflate-raw");

    if (output.length !== length) {
      invalid();
    }

    entry(files, path, output);
  }

  return files;
}
