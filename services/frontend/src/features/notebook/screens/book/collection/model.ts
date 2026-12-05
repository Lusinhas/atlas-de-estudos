import type { Entry } from "~/features/notebook/local/database";
import { href } from "~/features/notebook/screens/shared";

export const collections: Record<string, string> = {
  all: "Todas as coleções",
  review: "Fila de revisão",
  note: "Anotações",
  answer: "Respostas",
  progress: "Aulas concluídas",
  essay: "Rascunhos",
  training: "Treinos",
  bookmark: "Favoritos",
};

export function describe(entry: Entry) {
  const value = entry.value;
  const group = entry.collection === "draft" ? "essay" : entry.collection;
  const label = collections[group] ?? group;
  const title = String(
    value.anchorLabel ||
      value.title ||
      value.questionTitle ||
      value.essayTitle ||
      label,
  );
  const body = String(value.body ?? value.text ?? value.writing ?? value.choice ?? "");
  const subject = String(value.subject ?? value.topic ?? "");
  const search = fold([title, body, subject, label].join(" "));

  return { entry, label, title, group, body, search, url: href(value.href) };
}

export type RecordItem = ReturnType<typeof describe>;

export function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function belongs(item: RecordItem, group: string) {
  if (group === "review") {
    return item.group === "answer" && !!item.entry.value.review;
  }

  return group === "all" || item.group === group;
}
