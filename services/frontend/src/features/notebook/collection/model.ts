import type { Entry } from "~/features/notebook/database";
import { fold } from "~/features/notebook/highlight";
import {
  collections,
  completion,
  kindOf,
  marksOf,
  plainTitle,
} from "~/features/notebook/labels";
import { href } from "~/features/notebook/shared";

export function describe(entry: Entry) {
  const value = entry.value;
  const group = entry.collection === "draft" ? "essay" : entry.collection;
  const label = collections[group] ?? "Registro";
  const [kind, icon] = kindOf(group, entry);
  const title = plainTitle(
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
    marks: marksOf(group, value),
    url: href(value.href),
  };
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
  const done = (item: RecordItem) => completion(item.group, item.entry);
  const lessons = new Map(
    items.filter((item) => done(item) === "lesson").map((item) => [key(item), item]),
  );

  return items.filter((item) => {
    const lesson = done(item) === "training" ? lessons.get(key(item)) : undefined;

    if (lesson) {
      lesson.twins.push(item.entry);
    }

    return !lesson;
  });
}

function key(item: RecordItem) {
  return fold(item.title);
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
