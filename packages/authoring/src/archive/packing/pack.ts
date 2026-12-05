import { archiveByteLimit } from "../format";
import { blockSize, tarHeader } from "./header";
import { gzip } from "./stream";

interface ArchiveEntry {
  name: string;
  content: Uint8Array<ArrayBuffer>;
}

const ending = 2 * blockSize;
const padding = new Uint8Array(ending);

export async function packArchive(
  entries: readonly ArchiveEntry[],
  signal?: AbortSignal,
): Promise<Blob> {
  signal?.throwIfAborted();

  if (!entries.length || entries.length > 2048) {
    throw new RangeError("O pacote precisa conter entre 1 e 2.048 arquivos.");
  }

  const chunks = tarChunks(entries);
  const tar = new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(chunk);
      }
      controller.close();
    },
  });

  return gzip(tar, signal);
}

function tarChunks(entries: readonly ArchiveEntry[]) {
  const names = new Set<string>();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let total = ending;

  for (const { name, content } of entries) {
    if (names.has(name)) {
      throw new TypeError("O pacote contém caminhos de arquivo repetidos.");
    }

    const fill = (blockSize - (content.length % blockSize)) % blockSize;
    total += blockSize + content.length + fill;
    if (total > archiveByteLimit) {
      throw new RangeError("O pacote excede 32 MiB descomprimidos.");
    }

    names.add(name);
    chunks.push(tarHeader(name, content.length), content);
    if (fill) {
      chunks.push(padding.subarray(0, fill));
    }
  }

  chunks.push(padding);

  return chunks;
}
