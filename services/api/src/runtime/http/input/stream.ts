import { Failure } from "../output";

export async function bytes(stream: ReadableStream<Uint8Array>, limit: number) {
  const reader = stream.getReader();
  const pieces: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const part = await reader.read();

    if (part.done) {
      break;
    }

    total += part.value.byteLength;

    if (total > limit) {
      await reader.cancel();
      throw new Failure(413, "TOO_LARGE", "Arquivo muito grande.");
    }

    pieces.push(part.value);
  }

  const result = new Uint8Array(total);
  let offset = 0;

  for (const part of pieces) {
    result.set(part, offset);
    offset += part.byteLength;
  }

  return result;
}
