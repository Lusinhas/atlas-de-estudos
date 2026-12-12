import { institution, text } from "~/features/editor/records/display";
import type { Row } from "~/features/editor/session/state";

export interface Choice {
  id: string;
  label: string;
  title: string;
  detail: string;
}

export function choices(options: Row[] = []): Choice[] {
  return options.map((item) => {
    const title = String(item.title ?? item.name ?? item.id);
    const detail = context(item);

    return { id: String(item.id), label: named(item, title, detail), title, detail };
  });
}

export function labelOf(list: Choice[], id: string) {
  return list.find((choice) => choice.id === id)?.label ?? id;
}

export function resolve(list: Choice[], typed: string) {
  const value = typed.trim();
  const match = list.find((choice) => choice.label === value || choice.id === value);

  return match?.id ?? value;
}

export function filter(list: Choice[], typed: string, chosen: string) {
  const term = fold(typed.trim());
  const picked = list.find((choice) => choice.id === chosen);

  if (!term || picked?.label === typed) {
    return list;
  }

  return list.filter((choice) =>
    fold(`${choice.title} ${choice.detail}`).includes(term),
  );
}

export function cycle(index: number, step: number, total: number) {
  if (!total) {
    return -1;
  }

  if (index < 0) {
    return step > 0 ? 0 : total - 1;
  }

  return (index + step + total) % total;
}

function context(item: Row) {
  if (item.courseTitle) {
    return String(item.courseTitle);
  }

  return [institution(item), text(item.year)].filter(Boolean).join(" ");
}

function named(item: Row, title: string, detail: string) {
  if (!detail) {
    return title;
  }

  return item.courseTitle ? `${title} · ${detail}` : `${title} (${detail})`;
}

function fold(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
