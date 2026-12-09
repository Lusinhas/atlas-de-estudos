import type { RecordItem } from "~/features/notebook/collection/model";

export interface Item {
  key: string;
  title: string;
  kind: string;
  icon: string;
  url: string;
}

const shown = 3;

export async function recent(): Promise<Item[]> {
  try {
    const [{ entries }, { distinct }] = await Promise.all([
      import("~/features/sync/records"),
      import("~/features/notebook/collection/model"),
    ]);

    return onePerPage(distinct(await entries()))
      .slice(0, shown)
      .map(toItem);
  } catch {
    return [];
  }
}

export function onePerPage(items: RecordItem[]) {
  const pages = new Map<string, RecordItem[]>();

  for (const item of items) {
    if (!item.url || item.copy) {
      continue;
    }

    const page = new URL(item.url, "https://atlas.invalid").pathname;

    pages.set(page, [...(pages.get(page) ?? []), item]);
  }

  return [...pages.values()].map(named);
}

function named([latest, ...others]: RecordItem[]) {
  const title = [latest, ...others]
    .map((item) => item.title)
    .reduce((best, title) => (title.length > best.length ? title : best));

  return { ...latest, title };
}

function toItem(item: RecordItem): Item {
  return {
    key: `${item.entry.collection}/${item.entry.recordId}`,
    title: item.title,
    kind: item.kind,
    icon: item.icon,
    url: item.url ?? "/caderno",
  };
}
