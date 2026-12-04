import type { ArchivePart } from "@atlas/authoring";

export const batchLimit = 32 * 1024 * 1024;
export const blockSize = 512;

export function packedEntry(size: number) {
  return blockSize + Math.ceil(size / blockSize) * blockSize;
}

export function compressedBound(size: number) {
  return size + Math.ceil(size / 100) + 65536;
}

export function volumeBatches(parts: readonly ArchivePart[]) {
  const batches: ArchivePart[][] = [];
  let current: ArchivePart[] = [];
  let size = blockSize * 2;

  for (const part of parts) {
    const bound = packedEntry(compressedBound(part.bytes));

    if (current.length && size + bound > batchLimit) {
      batches.push(current);
      current = [];
      size = blockSize * 2;
    }

    current.push(part);
    size += bound;
  }

  if (current.length) {
    batches.push(current);
  }

  return batches;
}
