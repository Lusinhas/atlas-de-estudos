const maximum = 32 * 1024 * 1024;
const numbered = /^atlas-(\d{5,})-[a-z_]+\.tar\.gz$/;

export function partFilename(filename: string) {
  return numbered.test(filename);
}

export async function downloadBlob(response: Response) {
  const mime = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();

  if (response.status !== 200 || mime !== "application/gzip" || !response.body) {
    await response.body?.cancel();
    throw new Error("A API retornou uma parte inválida.");
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let received = 0;

  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      received += chunk.value.byteLength;
      if (received > maximum) {
        throw new Error("A parte recebida excede 32 MiB.");
      }
      chunks.push(Uint8Array.from(chunk.value));
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }

  if (!received) {
    throw new Error("A parte recebida está vazia.");
  }

  return new Blob(chunks, { type: mime });
}
