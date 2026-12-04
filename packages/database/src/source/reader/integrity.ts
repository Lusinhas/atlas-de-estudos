import { createHash } from "node:crypto";
import { closeSync, fstatSync, readSync } from "node:fs";
import type { FileEntry } from "../contracts";
import { openFile } from "../files";

const chunkSize = 256 * 1024;

export function* verifiedChunks(path: string, entry: FileEntry): Generator<Buffer> {
  const { file, size } = openFile(path);

  try {
    const mismatch = () => new Error(`Checksum ou tamanho divergente em ${path}`);

    if (size !== entry.bytes) {
      throw mismatch();
    }

    const hash = createHash("sha256");
    let remaining = size;

    while (remaining > 0) {
      const buffer = Buffer.allocUnsafe(Math.min(chunkSize, remaining));
      const read = readSync(file, buffer, 0, buffer.length, null);

      if (read === 0) {
        throw mismatch();
      }

      const chunk = buffer.subarray(0, read);
      hash.update(chunk);
      remaining -= read;
      yield chunk;
    }

    if (fstatSync(file).size !== entry.bytes || hash.digest("hex") !== entry.sha256) {
      throw mismatch();
    }
  } finally {
    closeSync(file);
  }
}
