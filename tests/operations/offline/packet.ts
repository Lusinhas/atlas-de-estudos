import type { OfflinePlan } from "../../../services/web/src/data/offline/storage";
import { question } from "../../../services/web/tests/bank";

export function plan(): OfflinePlan {
  const id = crypto.randomUUID();
  const title = "Um quarto de metro";
  const topic = { id, title, slug: "medidas" };
  const image = {
    id: crypto.randomUUID(),
    key: "media/regua.svg",
    url: "/api/acervo/midia/regua.svg",
    alt: "Quatro intervalos iguais",
    caption: null,
    credit: null,
    height: null,
    width: null,
    blurhash: null,
    mime: "image/svg+xml",
    bytes: 3,
  };
  const lesson = {
    ...topic,
    course: { ...topic, area: "matematica" as const },
    module: topic,
    kind: "base" as const,
    content: [
      {
        type: "figure" as const,
        layout: "wide" as const,
        asset: { assetId: image.id, alt: image.alt },
      },
    ],
    urlSlug: topic.slug,
    readingMinutes: 7,
    excerpt: "",
    position: 1,
    subtitle: null,
    publishedAt: null,
    cover: null,
  };
  const questions = Array.from({ length: 5 }, () => ({
    ...question,
    id: crypto.randomUUID(),
  }));

  return {
    id,
    title,
    figures: 1,
    bytes: 1000,
    readerBytes: 0,
    assets: [image],
    packet: {
      lesson: { lesson, assets: [image], previous: null, next: null },
      questions,
    },
  };
}
