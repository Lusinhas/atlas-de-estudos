import type { Page } from "../../model";
import { levels } from "../grid/rows";
import type { Entry, Legend } from "../result";
import { labels, plain } from "../versions";
import { type RecordLine, record } from "./records";
import { rotated, scope } from "./sections";

export function sums(pages: Page[], legend: Legend): Entry[] {
  return pages.flatMap((page) => {
    const vertical = page.lines.filter(rotated);
    const entries: RecordLine[] = [];
    let table = false;
    let group: string[] = [];

    for (const row of levels(page.lines.filter((l) => !rotated(l)))) {
      const text = plain(row.map((l) => l.text).join(" "));

      if (/\bQUEST(?:AO|OES)\b.*\b(?:GABARITO|RESPOSTAS?|SOMA)\b/u.test(text)) {
        table = true;
        continue;
      }

      const header = labels(text);

      if (header.length) {
        group = header;
        continue;
      }

      if (table) {
        const entry = record(row, legend);

        if (entry) {
          entries.push({ ...entry, group });
        }
      }
    }

    return scope(entries, vertical).flatMap((entry) =>
      [entry.number, ...entry.aliases].map((number) => ({ ...entry, number })),
    );
  });
}

export function sumSelection(entries: Entry[], version: string | undefined): Entry[] {
  if (version) {
    return entries;
  }

  const seen = new Set<number>();

  for (const entry of entries) {
    if (seen.has(entry.number)) {
      return entries;
    }

    seen.add(entry.number);
  }

  return entries.map((entry) => ({ ...entry, group: [] }));
}
