import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { useMatches } from "./control";
import { nextIndex, openSheet, useSearchShortcut } from "./keys";
import { Options } from "./options";

export function Finder({ initial }: { initial: string }) {
  const { shortName } = useSite();
  const [term, setTerm] = useState(initial);
  const [open, setOpen] = useState<boolean>();
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const cleared = useRef(false);
  const { items, label, busy } = useMatches(term, open === true);
  const chosen = open && !busy ? items[active] : undefined;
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

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function change(value: string) {
    if (cleared.current) {
      cleared.current = false;
      setTerm(value);
      return;
    }

    show(value);
    setActive(-1);
  }

  function dismiss(event: KeyboardEvent<HTMLFormElement>) {
    const value = input.current?.value ?? "";
    const sheet = openSheet(event.currentTarget);
    cleared.current = false;

    if (event.key !== "Escape") {
      return;
    }

    if (open && !(sheet && !value.trim())) {
      event.preventDefault();
      input.current?.focus();
      close();
    } else if (sheet) {
      event.preventDefault();
      sheet.hidePopover();
    } else {
      cleared.current = value !== "";
    }
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);

      const forward = event.key === "ArrowDown";
      const size = busy ? 0 : items.length;
      setActive((current) => nextIndex(current, size, forward));
    } else if (event.key === "Enter" && chosen) {
      event.preventDefault();
      location.assign(chosen.href);
    }
  }

  return (
    <form
      action="/busca"
      className="finder"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          close();
        }
      }}
      onKeyDown={dismiss}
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
        aria-activedescendant={chosen ? `search-result-${active}` : undefined}
        autoComplete="off"
        name="busca"
        placeholder="Buscar aulas, temas e questões"
        defaultValue={initial}
        onChange={(e) => change(e.currentTarget.value)}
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
        busy={busy}
        active={active}
        setActive={setActive}
        term={term}
      />
    </form>
  );
}
