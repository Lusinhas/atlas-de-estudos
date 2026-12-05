const entry = "manifest.json";

export type Volume = { file: File; number: number; section: string };

export async function assertStandalone(file: File) {
  if ((await initialManifest(file))?.volume) {
    throw new Error("Selecione a parte numerada com seu nome original.");
  }
}

async function initialManifest(file: File) {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const bytes = await firstBlock(file);
  const name = decoder.decode(bytes.subarray(0, 100)).split("\0")[0];
  const size = Number.parseInt(
    decoder.decode(bytes.subarray(124, 136)).split("\0")[0].trim(),
    8,
  );

  if (
    name !== entry ||
    !Number.isFinite(size) ||
    size < 1 ||
    size > 512 ||
    bytes.length < size + 512
  ) {
    return;
  }

  return JSON.parse(decoder.decode(bytes.subarray(512, 512 + size)));
}

export async function revision(part: Volume) {
  const manifest = await initialManifest(part.file);
  const volume = manifest?.volume;

  if (
    manifest?.format !== "atlas-package" ||
    manifest.version !== 1 ||
    volume?.number !== part.number ||
    volume?.section !== part.section ||
    typeof volume?.revision !== "string" ||
    !volume.revision.trim()
  ) {
    throw new Error(`O manifesto não corresponde a ${part.file.name}.`);
  }

  return volume.revision;
}

async function firstBlock(file: File) {
  const reader = file
    .slice(0, 64 * 1024)
    .stream()
    .pipeThrough(new DecompressionStream("gzip"))
    .getReader();
  const bytes = new Uint8Array(1024);
  let received = 0;

  try {
    while (received < bytes.length) {
      const chunk = await reader.read();
      if (chunk.done) {
        break;
      }
      const partial = chunk.value.subarray(0, bytes.length - received);
      bytes.set(partial, received);
      received += partial.length;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }

  return bytes.subarray(0, received);
}
