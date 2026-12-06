import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { AtlasIcon } from "~/ui/elements";
import { useMatches } from "./control";
import { nextIndex, useSearchShortcut } from "./keys";
import { Options } from "./options";

export function SearchMenu({ initial }: { initial: string }) {
  return (
    <>
      <button
        type="button"
        id="atlas-search-trigger"
        className="mast-trigger mast-find-trigger"
        aria-label="Abrir busca"
        aria-haspopup="dialog"
        {...{ commandfor: "atlas-search", command: "show-modal" }}
      >
        <AtlasIcon name="search" size={19} />
        <span>Buscar</span>
        <kbd>/</kbd>
      </button>
      <dialog
        id="atlas-search"
        className="search-dialog"
        aria-label="Buscar no Atlas"
        {...{ closedby: "any" }}
      >
        <search>
          <Finder initial={initial} />
        </search>
        <form method="dialog" className="search-dialog-close">
          <button type="submit" aria-label="Fechar busca">
            <AtlasIcon name="close" size={20} />
          </button>
        </form>
      </dialog>
    </>
  );
}

export function Finder({ initial }: { initial: string }) {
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
        if (event.key !== "Escape") {
          return;
        }

        event.preventDefault();
        if (!open) {
          event.currentTarget.closest("dialog")?.close();
          return;
        }

        input.current?.focus();
        setOpen(false);
        setActive(-1);
      }}
    >
      <div className="finder-field">
        <span className="finder-cue">
          <AtlasIcon name="search" size={19} />
        </span>
        <input
          type="search"
          role="combobox"
          ref={input}
          aria-label="Buscar em todo o Atlas"
          aria-keyshortcuts="/ Control+k Meta+k"
          aria-expanded={open === true}
          aria-controls="search-list"
          aria-autocomplete="list"
          aria-activedescendant={
            open && items[active] ? `search-result-${active}` : undefined
          }
          autoComplete="off"
          name="busca"
          placeholder="Tema ou questão"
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
      </div>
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
