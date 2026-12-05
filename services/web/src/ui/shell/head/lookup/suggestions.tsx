import { useEffect, useState } from "react";
import { Link } from "react-router";

import { type Match, searchMatches } from "./matches";

type State = { query: string; matches: Match[]; message: string };

export function useSuggestions(query: string) {
  const [state, update] = useState<State>({ query: "", matches: [], message: "" });

  useEffect(() => {
    if (query.length < 2) {
      return;
    }

    const request = new AbortController();
    const timer = setTimeout(() => {
      void searchMatches(query, request.signal).then(
        (matches) => {
          if (!request.signal.aborted) {
            update({ query, matches, message: "Nenhuma sugestão encontrada." });
          }
        },
        () => {
          if (!request.signal.aborted) {
            update({ query, matches: [], message: "Sugestões indisponíveis." });
          }
        },
      );
    }, 180);

    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [query]);

  return state.query === query
    ? state
    : { query, matches: [], message: "Buscando sugestões…" };
}

export function Suggestions({
  id,
  active,
  options,
  introductory,
  message,
}: {
  id: string;
  active: number;
  options: Match[];
  introductory: boolean;
  message?: string;
}) {
  return (
    <div className="atlas-suggestions">
      {introductory ? (
        <p>Sugestões para começar</p>
      ) : (
        message && <p role="status">{message}</p>
      )}
      <div id={id} role="listbox" aria-label="Sugestões de busca">
        {options.map(({ href, label, group }, index) => (
          <Link
            key={href}
            id={`${id}-${index}`}
            to={href}
            tabIndex={-1}
            role="option"
            aria-selected={index === active}
          >
            <span>{label}</span>
            {group && <small>{group}</small>}
          </Link>
        ))}
      </div>
    </div>
  );
}
