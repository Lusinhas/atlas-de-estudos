const requestLimit = 24 * 1024 * 1024;

export async function gzip(
  tar: ReadableStream<Uint8Array<ArrayBuffer>>,
  signal?: AbortSignal,
) {
  const compressed = tar.pipeThrough(new CompressionStream("gzip"), { signal });
  const reader = compressed.getReader();
  const chunks: BlobPart[] = [];
  let size = 0;

  try {
    for (let item = await reader.read(); !item.done; item = await reader.read()) {
      size += item.value.byteLength;
      if (size >= requestLimit) {
        throw new RangeError("O pacote compactado excede o limite de envio de 24 MiB.");
      }

      chunks.push(item.value);
    }

    signal?.throwIfAborted();
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }

  return new Blob(chunks, { type: "application/gzip" });
}
