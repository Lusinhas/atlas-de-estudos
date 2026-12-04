import { footer, malformed, nameAt, read } from "./reader";

const maximumDirectoryBytes = 32 * 1024 * 1024;
const maximumNameBytes = 512 + 3;

export type ZipEntry = {
  name: string;
  nameLength: number;
  size: number;
  packed: number;
  checksum: number;
  flags: number;
  method: number;
  local: number;
};

export async function directory(file: File, signal: AbortSignal) {
  const { offset, end } = await footer(file, signal);
  const count = end.getUint16(10, true);
  const bytes = end.getUint32(12, true);
  const start = end.getUint32(16, true);

  if (bytes > maximumDirectoryBytes) {
    throw new RangeError("O índice do ZIP excede o limite de 32 MiB.");
  }

  if (
    end.getUint32(4, true) !== 0 ||
    end.getUint16(8, true) !== count ||
    start + bytes !== offset ||
    count * 46 > bytes
  ) {
    malformed();
  }

  const entries = [];
  let cursor = start;
  let windowStart = start;
  let window = new DataView(new ArrayBuffer(0));

  for (let i = 0; i < count; i++) {
    const headerEnd = cursor + 46;

    if (headerEnd > offset) {
      malformed();
    }

    if (headerEnd > windowStart + window.byteLength) {
      windowStart = cursor;
      window = await read(file, cursor, Math.min(65536, offset - cursor), signal);
    }

    const header = new DataView(window.buffer, cursor - windowStart, 46);
    const length = header.getUint16(28, true);

    if (length > maximumNameBytes) {
      throw new RangeError("Um nome de arquivo no índice do ZIP é longo demais.");
    }

    const next =
      headerEnd + length + header.getUint16(30, true) + header.getUint16(32, true);

    if (header.getUint32(0, true) !== 0x02014b50 || next > offset || !length) {
      malformed();
    }

    const name =
      headerEnd + length <= windowStart + window.byteLength
        ? nameAt(window, headerEnd - windowStart, length)
        : nameAt(await read(file, headerEnd, length, signal), 0, length);
    entries.push(unpack(header, name, length));
    cursor = next;
  }

  if (cursor !== offset) {
    malformed();
  }

  return { start, entries };
}

function unpack(header: DataView, name: string, nameLength: number): ZipEntry {
  const mode = (header.getUint32(38, true) >>> 16) & 0xf000;
  const expected = name.endsWith("/") ? 0x4000 : 0x8000;

  if (header.getUint16(34, true) !== 0 || (mode && mode !== expected)) {
    malformed();
  }

  return {
    name,
    nameLength,
    flags: header.getUint16(8, true),
    method: header.getUint16(10, true),
    checksum: header.getUint32(16, true),
    packed: header.getUint32(20, true),
    size: header.getUint32(24, true),
    local: header.getUint32(42, true),
  };
}
