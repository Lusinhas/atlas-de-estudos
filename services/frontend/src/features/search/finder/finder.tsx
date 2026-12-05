import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Icon } from "~/ui/elements";
import { useMatches } from "./control";
import { Options } from "./options";

export function Finder({
  initial,
  locked = false,
}: {
  initial: string;
  locked?: boolean;
}) {
  const [term, setTerm] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const { items, label } = useMatches(term, open);

  useEffect(() => {
    function shortcut(event: globalThis.KeyboardEvent) {
      const el = event.target as HTMLElement;

      if (el.matches("input,textarea,select") || el.isContentEditable) {
        return;
      }

      if (
        event.key === "/" ||
        ((event.ctrlKey || event.metaKey) && event.key === "k")
      ) {
        event.preventDefault();
        input.current?.focus();
      }
    }

    if (locked) {
      return;
    }

    window.addEventListener("keydown", shortcut);

    return () => window.removeEventListener("keydown", shortcut);
  }, [locked]);

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);

      const forward = event.key === "ArrowDown";
      setActive((i) =>
        forward ? Math.min(i + 1, items.length - 1) : Math.max(0, i - 1),
      );
    } else if (event.key === "Enter" && open && items[active]) {
      event.preventDefault();
      location.assign(items[active].href);
    }
  }

  return (
    <search className="global-search">
      <form
        action="/busca"
        className="finder"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setOpen(false);
            setActive(-1);
          }
        }}
      >
        <input
          type="search"
          role="combobox"
          ref={input}
          aria-label="Buscar em todo o Atlas"
          aria-expanded={open}
          aria-controls="search-list"
          aria-autocomplete="list"
          aria-activedescendant={
            open && active >= 0 ? `search-result-${active}` : undefined
          }
          autoComplete="off"
          disabled={locked}
          name="busca"
          placeholder={
            locked
              ? "Entre para pesquisar no acervo"
              : "Encontre aulas, temas e questões"
          }
          value={term}
          onChange={(e) => {
            setTerm(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          maxLength={160}
          onFocus={() => setOpen(true)}
          onKeyDown={navigate}
        />
        {!locked && <kbd>/</kbd>}
        <button disabled={locked} aria-label="Buscar no acervo" type="submit">
          <Icon name="search" size={20} />
        </button>
        {open && (
          <Options
            items={items}
            label={label}
            active={active}
            setActive={setActive}
            term={term}
          />
        )}
      </form>
    </search>
  );
}
