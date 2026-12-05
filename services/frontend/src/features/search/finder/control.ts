import { useEffect, useState } from "react";
import { type Result, search, starters } from "~/features/search/query/model";

export function useMatches(text: string, visible: boolean) {
  const [items, setItems] = useState<Result[]>([]);
  const [label, setLabel] = useState("");
  const basic = text.trim().length < 2;

  useEffect(() => {
    if (basic || !visible) {
      return;
    }

    const controller = new AbortController();
    setItems([]);
    setLabel("Buscando…");

    const timer = setTimeout(async () => {
      try {
        const next = await search(text, fetch, 3, controller.signal);

        if (!controller.signal.aborted) {
          setItems(next);
          setLabel(
            next.length ? `${next.length} sugestões` : "Nenhuma sugestão encontrada",
          );
        }
      } catch {
        if (!controller.signal.aborted) {
          setLabel("Busca indisponível");
        }
      }
    }, 160);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, visible, basic]);

  return {
    items: basic ? starters : items,
    label: basic ? "Sugestões para começar" : label,
    basic,
  };
}
