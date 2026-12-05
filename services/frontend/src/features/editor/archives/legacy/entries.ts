import type { LegacyEntry } from "./archive";

const crcTable = Uint32Array.from({ length: 256 }, (_, byte) => {
  let crc = byte;

  for (let bit = 0; bit < 8; bit++) {
    crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }

  return crc;
});

export async function inflate(entry: LegacyEntry, signal: AbortSignal) {
  if (entry.method === 0) {
    return new Uint8Array(await entry.compressed.arrayBuffer());
  }

  const stream = entry.compressed
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  const reader = stream.getReader();
  const bytes = new Uint8Array(entry.size);
  let size = 0;

  try {
    for (;;) {
      signal.throwIfAborted();
      const { done, value } = await reader.read();

      if (done) {
        return bytes.subarray(0, size);
      }

      if (size + value.byteLength > bytes.length) {
        throw new TypeError("Um arquivo do ZIP não corresponde ao tamanho declarado.");
      }

      bytes.set(value, size);
      size += value.byteLength;
    }
  } finally {
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export function verify(entry: LegacyEntry, bytes: Uint8Array) {
  let crc = 0xffffffff;

  for (const byte of bytes) {
    crc = (crc >>> 8) ^ (crcTable[(crc ^ byte) & 255] ?? 0);
  }

  if (bytes.length !== entry.size || (crc ^ 0xffffffff) >>> 0 !== entry.checksum) {
    throw new TypeError("Um arquivo do ZIP está incompleto ou corrompido.");
  }
}
