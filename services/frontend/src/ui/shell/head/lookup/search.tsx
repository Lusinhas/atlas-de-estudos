import { useId, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { Icon } from "../../frame/icons";
import { searchOptions } from "./matches";
import { nextMatch, useSearchShortcut } from "./shortcut";
import { Suggestions, useSuggestions } from "./suggestions";

export function Search() {
  const input = useRef<HTMLInputElement>(null);
  const list = useId();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(() => params.get("busca") ?? "");
  const [focused, focus] = useState(false);
  const [active, select] = useState(-1);
  const term = query.trim();
  const results = useSuggestions(focused ? term : "");
  const complete = `/busca?${new URLSearchParams({ busca: term })}`;
  const options = searchOptions(term, results.matches, complete);

  useSearchShortcut(input);

  return (
    <search className="atlas-finder">
      <form
        className="atlas-search"
        action="/busca"
        method="get"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            focus(false);
          }
        }}
        onSubmit={(event) => {
          event.preventDefault();
          const match = focused ? options[active] : undefined;

          if (match || term.length >= 2) {
            focus(false);
            navigate(match?.href ?? complete);
          }
        }}
      >
        <input
          ref={input}
          type="search"
          name="busca"
          role="combobox"
          aria-label="Buscar em todo o Atlas"
          aria-autocomplete="list"
          aria-expanded={focused}
          aria-controls={focused ? list : undefined}
          aria-activedescendant={
            focused && options[active] ? `${list}-${active}` : undefined
          }
          autoComplete="off"
          placeholder="Encontre aulas, temas e questões"
          maxLength={160}
          value={query}
          onFocus={() => focus(true)}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            select(-1);
            focus(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              focus(false);
              select(-1);
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              focus(true);
              const direction = event.key === "ArrowDown" ? 1 : -1;
              select(nextMatch(active, options.length, direction));
            }
          }}
        />
        <kbd>/</kbd>
        <button type="submit" aria-label="Buscar no acervo">
          <Icon name="search" size={20} />
        </button>
        {focused && (
          <Suggestions
            id={list}
            active={active}
            options={options}
            introductory={term.length < 2}
            message={results.matches.length ? undefined : results.message}
          />
        )}
      </form>
    </search>
  );
}
