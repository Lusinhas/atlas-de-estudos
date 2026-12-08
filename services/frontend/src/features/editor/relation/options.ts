import { institution, text } from "~/features/editor/records/display";
import type { Row } from "~/features/editor/session/state";

export interface Choice {
  id: string;
  label: string;
}

export function choices(options: Row[] = []): Choice[] {
  const named = options.map((item) => ({ id: String(item.id), label: name(item) }));
  const counts = new Map<string, number>();

  for (const { label } of named) {
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return named.map((choice) => {
    const repeated = (counts.get(choice.label) ?? 0) > 1;

    return repeated ? { ...choice, label: `${choice.label} · ${choice.id}` } : choice;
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

function name(item: Row) {
  const title = String(item.title ?? item.name ?? item.id);
  const source = [institution(item), text(item.year)].filter(Boolean).join(" ");

  if (item.courseTitle) {
    return `${title} · ${String(item.courseTitle)}`;
  }

  return source ? `${title} (${source})` : title;
}
