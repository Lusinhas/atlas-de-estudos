import type { Entry } from "~/features/notebook/database";
import { fold } from "~/features/notebook/highlight";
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
  note: ["Anotação", "annotation"],
  answer: ["Resposta", "question"],
  progress: ["Aula concluída", "done"],
  essay: ["Rascunho", "essay"],
  training: ["Treino", "track"],
  bookmark: ["Favorito", "bookmark"],
};

const fallback: [string, string] = ["Registro", "note"];

export function describe(entry: Entry) {
  const value = entry.value;
  const group = entry.collection === "draft" ? "essay" : entry.collection;
  const label = collections[group] ?? fallback[0];
  const [kind, icon] = kinds[group] ?? fallback;
  const title = untyped(
    String(
      value.anchorLabel ||
        value.title ||
        value.questionTitle ||
        value.essayTitle ||
        label,
    ),
  );
  const body = String(value.body ?? value.text ?? value.writing ?? value.choice ?? "");
  const subject = String(value.subject ?? value.topic ?? "");
  const search = fold([title, body, subject, label].join(" "));
  const excerpt =
    group === "answer" && /^[a-z]$/i.test(body) ? `Alternativa ${body}` : body;
  const twins: Entry[] = [];

  return {
    entry,
    twins,
    label,
    kind,
    icon,
    title,
    group,
    body,
    excerpt,
    search,
    marks: flags(group, value),
    url: href(value.href),
  };
}

function untyped(title: string) {
  return title.replace(/\s*·\s*/gu, ", ");
}

function flags(group: string, value: Entry["value"]) {
  const marks: [string, string][] = [];

  if (group === "answer" && typeof value.correct === "boolean") {
    marks.push(value.correct ? ["Correta", "correct"] : ["Incorreta", "close"]);
  }

  if (group === "answer" && value.review) {
    marks.push(["Na fila de revisão", "bookmark"]);
  }

  return marks;
}

export type RecordItem = ReturnType<typeof describe>;

export function distinct(rows: Entry[]) {
  const shown = rows.filter((row) => !row.deletedAt && row.collection !== "setting");

  return latest(merge(shown.map(describe)));
}

export function arrange(items: RecordItem[], kept: (RecordItem | undefined)[]) {
  const missing = kept.filter(
    (item): item is RecordItem =>
      !!item && !items.some((other) => same(other.entry, item.entry)),
  );

  return latest([...items, ...missing]);
}

function merge(items: RecordItem[]) {
  const lessons = new Map(
    items
      .filter((item) => completion(item) === "lesson")
      .map((item) => [fold(item.title), item]),
  );

  return items.filter((item) => {
    const lesson =
      completion(item) === "training" ? lessons.get(fold(item.title)) : undefined;

    if (lesson) {
      lesson.twins.push(item.entry);
    }

    return !lesson;
  });
}

function completion({ group, entry }: RecordItem) {
  const { title, trainingId } = entry.value;

  if (group !== "progress" || typeof title !== "string" || !title.trim()) {
    return undefined;
  }

  return trainingId || entry.recordId.startsWith("training:") ? "training" : "lesson";
}

function latest(items: RecordItem[]) {
  return items.toSorted((a, b) => b.entry.updatedAt.localeCompare(a.entry.updatedAt));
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
