import type { ZipEntry } from "./directory";
import { malformed, nameAt, read } from "./reader";

export async function member(
  file: File,
  entry: ZipEntry,
  limit: number,
  signal: AbortSignal,
  legacy: boolean,
) {
  if (!legacy && entry.method !== 0) {
    throw new TypeError("Os volumes precisam estar guardados no ZIP sem recompressão.");
  }

  if (
    ![0, 8].includes(entry.method) ||
    (entry.method === 0 && entry.packed !== entry.size) ||
    entry.flags & ~(entry.method === 8 ? 0x080e : 0x0808)
  ) {
    malformed();
  }

  const length = 30 + entry.nameLength;

  if (entry.local + length > limit) {
    malformed();
  }

  const head = await read(file, entry.local, length, signal);
  const descriptor = Boolean(entry.flags & 8);
  const start = entry.local + length + head.getUint16(28, true);
  const end = start + entry.packed;

  if (
    head.getUint32(0, true) !== 0x04034b50 ||
    head.getUint16(6, true) !== entry.flags ||
    head.getUint16(8, true) !== entry.method ||
    head.getUint16(26, true) !== entry.nameLength ||
    nameAt(head, 30, entry.nameLength) !== entry.name ||
    !sizesMatch(head, entry, descriptor) ||
    end > limit
  ) {
    malformed();
  }

  if (!legacy && descriptor) {
    await checkDescriptor(file, entry, end, limit, signal);
  } else if (!legacy && end !== limit) {
    malformed();
  }

  return file.slice(start, end);
}

function sizesMatch(head: DataView, entry: ZipEntry, descriptor: boolean) {
  return [entry.checksum, entry.packed, entry.size].every((expected, index) => {
    const actual = head.getUint32(14 + index * 4, true);

    return actual === expected || (descriptor && actual === 0);
  });
}

async function checkDescriptor(
  file: File,
  entry: ZipEntry,
  end: number,
  limit: number,
  signal: AbortSignal,
) {
  const size = limit - end;

  if (size !== 12 && size !== 16) {
    malformed();
  }

  const view = await read(file, end, size, signal);
  const at = size - 12;

  if (
    (at && view.getUint32(0, true) !== 0x08074b50) ||
    view.getUint32(at, true) !== entry.checksum ||
    view.getUint32(at + 4, true) !== entry.packed ||
    view.getUint32(at + 8, true) !== entry.size
  ) {
    malformed();
  }
}
