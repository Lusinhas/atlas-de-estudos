import { Form } from "react-router";

import { Icon } from "@/ui/symbols";
import { searchKeys } from "../behavior";
import Popup from "../panel";
import { useFinder } from "./state";

export function SearchForm({ initial }: { initial: string }) {
  const finder = useFinder(initial);

  return (
    <Form
      ref={finder.form}
      className="globalSearch"
      action="/busca"
      role="search"
      method="get"
      onSubmit={finder.dismiss}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          finder.dismiss();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.target !== finder.field.current) {
          finder.field.current?.focus();
          finder.dismiss();
        }
      }}
    >
      <input
        ref={finder.field}
        type="search"
        name="busca"
        role="combobox"
        autoComplete="off"
        maxLength={160}
        aria-label="Buscar em todo o Atlas"
        aria-keyshortcuts="/ Control+k Meta+k"
        aria-autocomplete="list"
        aria-controls={finder.id}
        aria-expanded={finder.open}
        aria-activedescendant={
          finder.open && finder.matches.items[finder.selected]
            ? `${finder.id}-${finder.selected}`
            : undefined
        }
        placeholder="Encontre aulas, temas e questões"
        value={finder.value}
        onChange={(event) => finder.change(event.currentTarget.value)}
        onFocus={finder.show}
        onClick={finder.show}
        onKeyDown={(event) => {
          searchKeys(event, { ...finder, count: finder.matches.items.length });
        }}
      />
      <kbd>/</kbd>
      <button type="submit" aria-label="Buscar no acervo">
        <Icon name="search" />
      </button>
      <Popup {...finder} />
    </Form>
  );
}
