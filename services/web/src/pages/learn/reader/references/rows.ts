import type { ReadingSource } from "../structure/sources";
import { citation } from "./format";

type Work = ReturnType<typeof citation>;
type Entry = { key: string; item: Work; notes: Set<string>; contexts: Set<string> };

export function referenceRows(sources: ReadingSource[]) {
  const rows = new Map<string, Entry>();

  for (const source of sources) {
    const item = citation(source);
    const key = locationKey(item) ?? `print:${rows.size}`;
    const row = rows.get(key) ?? { key, item, notes: new Set(), contexts: new Set() };

    if (item.note) {
      if (!row.item.note) {
        row.item = item;
      }

      row.notes.add(item.note);
    }

    if (source.context) {
      row.contexts.add(source.context);
    }

    rows.set(key, row);
  }

  return Array.from(rows.values(), ({ key, item, notes, contexts }) => ({
    key,
    item,
    descriptions: [...(notes.size ? notes : contexts)],
  }));
}

function locationKey(item: Work) {
  if (!item.href) {
    return undefined;
  }

  const url = new URL(item.href, "https://atlas.invalid");
  const time = item.title.match(/\b\d{1,3}:\d{2}(?::\d{2})?\b/u)?.[0];
  const work = url.pathname === "/" && !url.search && !url.hash ? item.title : "";

  return JSON.stringify([item.href, item.page, item.accessedAt, time, work]);
}
