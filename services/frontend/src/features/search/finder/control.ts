import { useEffect, useState } from "react";
import { type Result, search, starters } from "~/features/search/query/model";

interface Matches {
  query: string;
  items: Result[];
  label: string;
}

export function useMatches(text: string, visible: boolean) {
  const [matches, setMatches] = useState<Matches>();
  const query = text.trim();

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

  if (query.length < 2) {
    return { items: starters, label: "Sugestões para começar" };
  }

  return matches?.query === query ? matches : { items: [], label: "Buscando…" };
}
