export interface Topic {
  id: string;
  slug: string;
  title: string;
}

export interface Course extends Topic {
  area: string;
  description?: string;
  count?: number;
  stageCount?: number;
  itemCount?: number;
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
