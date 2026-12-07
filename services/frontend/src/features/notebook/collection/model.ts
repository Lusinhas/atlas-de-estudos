import type { Entry } from "~/features/notebook/database";
import { href } from "~/features/notebook/shared";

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

const kinds: Record<string, [string, string]> = {
  note: ["Anotação", "notebook"],
  answer: ["Resposta", "questions"],
  progress: ["Aula concluída", "study"],
  essay: ["Rascunho", "writing"],
  training: ["Treino", "training"],
  bookmark: ["Favorito", "study"],
};

export function describe(entry: Entry) {
  const value = entry.value;
  const group = entry.collection === "draft" ? "essay" : entry.collection;
  const label = collections[group] ?? group;
  const [kind, area] = kinds[group] ?? [label, "notebook"];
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

  return {
    entry,
    label,
    kind,
    area,
    title,
    group,
    body,
    search,
    url: href(value.href),
  };
}

export type RecordItem = ReturnType<typeof describe>;

export function arrange(rows: Entry[], kept: (RecordItem | undefined)[]) {
  const visible = rows.map(describe);

  for (const item of kept) {
    if (item && !visible.some((other) => same(other.entry, item.entry))) {
      visible.push(item);
    }
  }

  return visible.sort((a, b) => b.entry.updatedAt.localeCompare(a.entry.updatedAt));
}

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

export function identity(item: RecordItem) {
  return JSON.stringify([item.group, item.entry.recordId, item.entry.collection]);
}

function same(a: Entry, b: Entry) {
  return a.collection === b.collection && a.recordId === b.recordId;
}
