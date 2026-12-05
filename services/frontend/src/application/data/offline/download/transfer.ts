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

      if (!response.ok || !response.headers.get("Content-Type")?.startsWith("image/")) {
        throw new Error("Uma figura não pôde ser baixada. Tente novamente.");
      }

      const blob = await response.blob();

      if (blob.size !== asset.bytes) {
        throw new Error("Uma figura mudou de tamanho. Atualize o conjunto da aula.");
      }

      figures.set(asset.id, blob);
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
