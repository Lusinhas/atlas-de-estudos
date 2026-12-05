import { previewSize } from "./header";

const chunkSize = 1024;

export async function archivePrefix(file: File, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const initial = new Uint8Array(await file.slice(0, chunkSize).arrayBuffer());
  signal?.throwIfAborted();

  if (initial[0] !== 31 || initial[1] !== 139) {
    return;
  }

  const source = compressedPrefix(file, initial);
  const stream = source.pipeThrough(new DecompressionStream("gzip"), {
    signal,
  });
  const reader = stream.getReader();
  const output = new Uint8Array(previewSize);
  let position = 0;

  try {
    while (position < output.length) {
      const chunk = await reader.read();

      if (chunk.done) {
        break;
      }

      const bytes = chunk.value.subarray(0, output.length - position);

      output.set(bytes, position);
      position += bytes.length;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }

  return output.subarray(0, position);
}

function compressedPrefix(file: File, initial: Uint8Array<ArrayBuffer>) {
  const maximum = 64 * 1024;
  let offset = initial.byteLength;

  return new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(controller) {
      controller.enqueue(initial);
    },

    async pull(controller) {
      if (offset === file.size) {
        controller.close();

        return;
      }

      if (offset >= maximum) {
        throw new TypeError("O cabeçalho compactado da parte excede o limite.");
      }

      const end = Math.min(offset + chunkSize, file.size);
      const chunk = await file.slice(offset, end).arrayBuffer();

      offset = end;
      controller.enqueue(new Uint8Array(chunk));
    },
  });
}
