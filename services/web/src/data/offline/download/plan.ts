import { lessonDetailDtoSchema, questionDetailDtoSchema } from "@atlas/core";
import { type OfflinePlan, offlineHref, type Packet } from "../storage";
import { figures } from "./figures";

export async function prepareOffline(lessonId: string): Promise<OfflinePlan> {
  const response = await fetch("/api/offline/" + encodeURIComponent(lessonId), {
    credentials: "omit",
    redirect: "error",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error("Esta aula não está disponível para baixar.");
  }

  const content = await response.arrayBuffer();
  const raw = JSON.parse(new TextDecoder().decode(content));
  const packet: Packet = {
    lesson: lessonDetailDtoSchema.parse(raw.lesson),
    questions: questionDetailDtoSchema.array().length(5).parse(raw.questions),
  };
  const { id, title } = packet.lesson.lesson;

  if (id !== lessonId || new Set(packet.questions.map((q) => q.id)).size !== 5) {
    throw new Error("Não foi possível identificar o conjunto da aula.");
  }

  const assets = figures(packet);
  const bytes = assets.reduce(
    (total, asset) => total + asset.bytes,
    content.byteLength,
  );

  const readerBytes = await shellSize();

  return { id, title, packet, assets, bytes, readerBytes, figures: assets.length };
}

async function shellSize() {
  const reader = await fetch("/caderno/sem-rede/assets/shell.json", {
    credentials: "omit",
    redirect: "error",
    cache: "no-cache",
  });

  if (!reader.ok) {
    throw new Error("O leitor ainda não está disponível para baixar.");
  }

  const size: unknown = await reader.json();

  if (
    !size ||
    typeof size !== "object" ||
    !("cache" in size) ||
    typeof size.cache !== "string" ||
    !size.cache.startsWith("atlas-leitor-") ||
    !("bytes" in size) ||
    typeof size.bytes !== "number" ||
    !Number.isSafeInteger(size.bytes) ||
    size.bytes <= 0
  ) {
    throw new Error("O tamanho do leitor não está disponível.");
  }

  const cached =
    "caches" in globalThis &&
    (await caches.match(offlineHref(), { cacheName: size.cache }));

  return cached ? 0 : size.bytes;
}
