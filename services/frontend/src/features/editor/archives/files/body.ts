import { compressedBound } from "../batches/plan";
import { GzipCheck } from "../progress/check";

export function archiveBody(response: Response, volumeBytes: number) {
  if (!response.body) {
    throw new Error("A parte chegou sem conteúdo.");
  }

  const length = response.headers.get("content-length");
  const expected =
    !response.headers.has("content-encoding") && length ? Number(length) : null;

  if (typeof DecompressionStream !== "function") {
    throw new Error(
      "Este navegador não consegue verificar a descompactação dos volumes.",
    );
  }

  const limit = compressedBound(volumeBytes);
  const check = new GzipCheck(volumeBytes);
  const header = [31, 139, 8];
  let received = 0;

  return response.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      async transform(chunk, controller) {
        for (let i = 0; received + i < header.length && i < chunk.length; i++) {
          if (chunk[i] !== header[received + i]) {
            throw new Error("O arquivo recebido não é um volume gzip válido.");
          }
        }

        received += chunk.length;

        if (received > limit) {
          throw new Error("O tamanho do volume excedeu a previsão do plano.");
        }

        await check.write(chunk);
        controller.enqueue(chunk);
      },
      async flush() {
        if (received < 18 || (expected !== null && received !== expected)) {
          throw new Error("O volume chegou incompleto. Baixe essa parte novamente.");
        }

        await check.finish();
      },
    }),
  );
}

export function verifiedFile(response: Response, bytes: number) {
  const body = archiveBody(response, bytes);

  return new Response(body, { headers: { "Content-Type": "application/gzip" } }).blob();
}
