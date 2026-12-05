import { useState } from "react";

type Source = { sourceId: string };

export function usePicker(entries: Source[]) {
  const [history, setHistory] = useState([0]);

  return {
    index: history.at(-1) ?? 0,
    pick: () => setHistory((previous) => nextDraw(entries, previous)),
  };
}

export function nextDraw(entries: Source[], previous: number[], random = Math.random) {
  if (entries.length < 2) {
    return previous;
  }

  const last = previous.at(-1);
  const history = previous.length < entries.length ? previous : [];
  const seen = new Set(history.map((index) => entries[index]?.sourceId));
  const available = entries
    .map((_, index) => index)
    .filter((i) => !history.includes(i));
  const alternatives = available.filter((i) => i !== last);
  const candidates = alternatives.length ? alternatives : available;
  const different = candidates.filter(
    (i) => entries[i]?.sourceId !== entries[last ?? -1]?.sourceId,
  );
  const unseen = different.filter((i) => !seen.has(entries[i]?.sourceId));
  const pool = unseen.length ? unseen : different.length ? different : candidates;
  const next = pool[Math.floor(random() * pool.length)];

  return next === undefined ? previous : [...history, next];
}
