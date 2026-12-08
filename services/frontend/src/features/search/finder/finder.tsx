import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { useMatches } from "./control";
import { nextIndex, useSearchShortcut } from "./keys";
import { Options } from "./options";

export function Finder({ initial }: { initial: string }) {
  const { shortName } = useSite();
  const [term, setTerm] = useState(initial);
  const [open, setOpen] = useState<boolean>();
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const { items, label } = useMatches(term, open === true);
  useSearchShortcut(input);

  useEffect(() => {
    if (input.current) {
      setTerm(input.current.value);
    }
  }, []);

  function show(value: string) {
    setTerm(value);
    setOpen(true);
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);

      const forward = event.key === "ArrowDown";
      setActive((current) => nextIndex(current, items.length, forward));
    } else if (event.key === "Enter" && open && items[active]) {
      event.preventDefault();
      location.assign(items[active].href);
    }
  }

  return (
    <form
      action="/busca"
      className="finder"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          input.current?.focus();
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <input
        type="search"
        role="combobox"
        ref={input}
        aria-label={`Buscar em todo o ${shortName}`}
        aria-keyshortcuts="/ Control+k Meta+k"
        aria-expanded={open === true}
        aria-controls="search-list"
        aria-autocomplete="list"
        aria-activedescendant={
          open && items[active] ? `search-result-${active}` : undefined
        }
        autoComplete="off"
        name="busca"
        placeholder="Encontre aulas, temas e questões"
        defaultValue={initial}
        onChange={(e) => {
          show(e.currentTarget.value);
          setActive(-1);
        }}
        maxLength={160}
        onFocus={(event) => show(event.currentTarget.value)}
        onClick={(event) => show(event.currentTarget.value)}
        onKeyDown={navigate}
      />
      <kbd>/</kbd>
      <button aria-label="Buscar no acervo" type="submit">
        <Icon name="search" size={16} />
      </button>
      <Options
        open={open === true}
        items={open === undefined ? [] : items}
        label={label}
        active={active}
        setActive={setActive}
        term={term}
      />
    </form>
  );
}
