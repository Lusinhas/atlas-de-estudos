import { type MouseEvent, type ReactNode, useCallback, useState } from "react";
import { Form, Link, useLocation } from "react-router";

import { Button } from "@/ui";
import { useQueryForm } from "../browser";
import { ActiveFilters, activeNames, cleanQuery, clearFields } from "../filters";

export function SearchForm({
  children,
  placeholder,
  submit = "Buscar",
  applied,
}: {
  children?: ReactNode;
  placeholder: string;
  submit?: string;
  applied?: URLSearchParams;
}) {
  const { search, pathname } = useLocation();
  const values = new URLSearchParams(search);
  const [active, setActive] = useState(() => activeNames(applied ?? values));
  const sync = useCallback((node: HTMLFormElement) => {
    setActive(activeNames(new FormData(node)));
  }, []);
  const form = useQueryForm(search, sync);
  const destination = cleanQuery(pathname, search);

  function clear(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (form.current) {
      clearFields(form.current);
      form.current
        .querySelector<HTMLInputElement>('input[type="search"]')
        ?.focus({ preventScroll: true });
      setActive("");
    }

    if (destination === pathname + search) {
      event.preventDefault();
    }
  }

  return (
    <Form
      method="get"
      ref={form}
      onChange={(event) => sync(event.currentTarget)}
      onInput={(event) => sync(event.currentTarget)}
      className="finder catalogFilters"
      preventScrollReset
    >
      <label className="field">
        Pesquisar
        <input
          type="search"
          name="busca"
          defaultValue={values.get("busca") ?? ""}
          placeholder={placeholder}
          maxLength={160}
        />
      </label>
      <ActiveFilters value={active}>{children}</ActiveFilters>
      <div className="actions">
        <Button type="submit">{submit}</Button>
        {active && (
          <Link
            to={destination}
            onClick={clear}
            className="button light"
            preventScrollReset
          >
            Limpar filtros
          </Link>
        )}
      </div>
    </Form>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <p className="catalogNotice" role="status">
      {text}
    </p>
  );
}
