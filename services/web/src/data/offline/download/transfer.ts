import { type OfflinePlan, savePacket } from "../storage";
import { installReader } from "./worker";

export async function saveOffline(plan: OfflinePlan) {
  await installReader();
  const figures = new Map<string, Blob>();
  const controller = new AbortController();
  const remaining = plan.assets.values();

  async function download() {
    for (const asset of remaining) {
      const response = await fetch(asset.url, {
        credentials: "omit",
        redirect: "error",
        signal: controller.signal,
      });

      figures.set(asset.id, await readFigure(response, asset.bytes));
    }
  }

  try {
    await Promise.all(
      Array.from({ length: Math.min(3, plan.assets.length) }, download),
    );
  } catch (error) {
    controller.abort();
    throw error;
  }

  await savePacket(plan, figures);
}

export async function readFigure(response: Response, expectedBytes: number) {
  const type = response.headers.get("Content-Type");

  if (!response.ok || !type?.startsWith("image/")) {
    throw new Error("Uma figura não pôde ser baixada. Tente novamente.");
  }

  const changed = "Uma figura mudou de tamanho. Atualize o conjunto da aula.";
  let bytes = 0;
  const body = response.body?.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, stream) {
        bytes += chunk.byteLength;

        if (bytes > expectedBytes) {
          throw new Error(changed);
        }

        stream.enqueue(chunk);
      },
    }),
  );
  const blob = await new Response(body, { headers: { "Content-Type": type } }).blob();

  if (bytes !== expectedBytes) {
    throw new Error(changed);
  }

  return blob.type ? blob : blob.slice(0, bytes, type);
}
