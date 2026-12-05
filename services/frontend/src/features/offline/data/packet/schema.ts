import {
  entries,
  identifier,
  object,
  type RecordData,
  text,
} from "../../../study/data/values";
import { type Asset, collectMedia } from "./media";

export interface Packet {
  id: string;
  title: string;
  detail: RecordData;
  questions: RecordData[];
  assets: Asset[];
}

export interface SavedPacket extends Packet {
  savedAt: string;
}

export function packet(expected: string, value: unknown): Packet {
  const response = object(value);
  const detail = object(response.lesson);
  const lesson = object(detail.lesson);
  const id = identifier(lesson.id);
  const title = text(lesson.title);
  const questions = entries(response.questions);
  const ids = new Set(questions.map((question) => identifier(question.id)));

  if (
    id !== expected ||
    !title ||
    questions.length !== 5 ||
    ids.size !== 5 ||
    ids.has("")
  ) {
    throw new Error("O acervo retornou um conjunto de estudo incompleto.");
  }

  return { id, title, detail, questions, assets: collectMedia(detail, questions) };
}

export function readerLink(id: string) {
  const query = new URLSearchParams({ aula: id });

  return `/caderno/sem-rede/leitor.html?${query}`;
}
