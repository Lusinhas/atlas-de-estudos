import { lessonDetailDtoSchema, questionDetailDtoSchema } from "@atlas/core";
import { apiPath } from "@atlas/transport";
import { figures } from "../download/figures";
import type { OfflineItem, Packet } from "../storage/types";
import { object } from "./source";

export interface Lesson {
  item: OfflineItem;
  packet: Packet;
  figures: Map<string, Blob>;
}

export function convert(value: unknown, files: unknown[]): Lesson | undefined {
  const row = object(value);
  const lesson = lessonDetailDtoSchema.safeParse(row.detail);
  const questions = questionDetailDtoSchema.array().length(5).safeParse(row.questions);
  if (!lesson.success || !questions.success || !timestamp(row.savedAt)) {
    return;
  }

  const packet = { lesson: lesson.data, questions: questions.data };
  const { id, title } = packet.lesson.lesson;
  if (
    id !== row.id ||
    new Set(packet.questions.map((question) => question.id)).size !== 5
  ) {
    return;
  }

  const images = recoverFigures(packet, files);
  if (!images) {
    return;
  }

  const bytes =
    new TextEncoder().encode(JSON.stringify(packet)).byteLength +
    [...images.values()].reduce((total, image) => total + image.size, 0);

  return {
    item: { id, title, savedAt: row.savedAt, bytes, recovered: true },
    packet,
    figures: images,
  };
}

function recoverFigures(packet: Packet, files: unknown[]) {
  const stored = new Map<unknown, unknown>();
  for (const file of files) {
    const { url, body } = object(file);
    const canonical = mediaPath(url);
    if (canonical) {
      stored.set(canonical, body);
    }
  }

  const recovered = new Map<string, Blob>();
  try {
    for (const asset of figures(packet, mediaPath)) {
      const body = stored.get(mediaPath(asset.url));
      if (
        !(body instanceof Blob) ||
        !body.size ||
        (asset.bytes && body.size !== asset.bytes)
      ) {
        return;
      }

      recovered.set(asset.id, body.slice(0, body.size, asset.mime));
    }
  } catch {
    return;
  }

  return recovered;
}

function mediaPath(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^\/api\/(?:acervo|assets)(?:\/[a-zA-Z0-9._-]+)+$/.test(value)
  ) {
    return;
  }

  try {
    return apiPath(value);
  } catch {
    return;
  }
}

function timestamp(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}
