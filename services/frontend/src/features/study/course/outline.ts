import type { EmblemIcon } from "~/ui/emblem";

export interface Topic {
  id: string;
  slug: string;
  title: string;
}

export interface Category {
  slug: string;
  name: string;
  icon?: EmblemIcon | null;
}

export interface Course extends Topic {
  area: string;
  description?: string;
  count?: number;
  stageCount?: number;
  itemCount?: number;
  readingMinutes?: number;
  icon?: EmblemIcon | null;
  category?: Category | null;
}

export function groups<T>(items: T[], group: (item: T) => string) {
  const result = new Map<string, T[]>();

  for (const item of items) {
    const key = group(item);
    const list = result.get(key) ?? [];

    list.push(item);
    result.set(key, list);
  }

  return Array.from(result);
}

export function amount(value: number | undefined, singular: string, plural: string) {
  const count = value ?? 0;

  return `${count.toLocaleString("pt-BR")} ${count === 1 ? singular : plural}`;
}

export function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (!hours) {
    return `${minutes} min`;
  }

  return rest ? `${hours}h${String(rest).padStart(2, "0")}` : `${hours}h`;
}
