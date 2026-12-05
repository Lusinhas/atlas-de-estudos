import type { AssetDto, LessonDetailDto, QuestionDetailDto } from "@atlas/core";

export interface Packet {
  lesson: LessonDetailDto;
  questions: QuestionDetailDto[];
}

export interface OfflineItem {
  id: string;
  title: string;
  bytes: number;
  savedAt: string;
  recovered?: true;
}

export interface OfflinePlan extends Pick<OfflineItem, "id" | "title" | "bytes"> {
  figures: number;
  readerBytes: number;
  packet: Packet;
  assets: AssetDto[];
}

export function offlineHref(id?: string) {
  const path = "/caderno/sem-rede/leitor.html";

  return id ? `${path}?aula=${encodeURIComponent(id)}` : path;
}

export function imagePath(id: string, assetId: string) {
  const base = "/caderno/sem-rede/figura";
  return `${base}/${encodeURIComponent(id)}/${encodeURIComponent(assetId)}`;
}
