import { useEffect, useState } from "react";
import { type Result, search, starters } from "~/features/search/data/model";

interface Matches {
  query?: string;
  items: Result[];
  label: string;
}

const starting: Matches = { items: starters, label: "Sugestões para começar" };

export function useMatches(text: string, visible: boolean) {
  const [matches, setMatches] = useState<Matches>();
  const query = text.trim();
  const ready =
    query.length < 2 ? starting : matches?.query === query ? matches : undefined;
  const [last, setLast] = useState(starting);

  useEffect(() => {
    if (query.length < 2 || !visible) {
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const items = await search(query, fetch, 3, controller.signal);

        if (!controller.signal.aborted) {
          setMatches({
            query,
            items,
            label: items.length
              ? `${items.length} ${items.length === 1 ? "sugestão" : "sugestões"}`
              : "Nenhuma sugestão encontrada",
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setMatches({ query, items: [], label: "Busca indisponível" });
        }
      }
    }, 160);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, visible]);

  if (ready && ready !== last) {
    setLast(ready);
  }

  if (ready) {
    return { ...ready, busy: false };
  }

  const label = last === starting || !last.items.length ? "Buscando…" : last.label;

  return { items: last.items, label, busy: true };
}
