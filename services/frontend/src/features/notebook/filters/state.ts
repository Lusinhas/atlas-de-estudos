import { useCallback, useEffect, useRef, useState } from "react";
import { closePopovers, FilterControls } from "~/ui/filters";
import { captureFocus, restoreFocus, type SavedFocus } from "~/ui/filters/client/focus";

type Go = (next: URL, typing?: boolean) => void;

export type FilterState = ReturnType<typeof useFilterUrl>;

export function useFilterUrl(manual: boolean) {
  const [url, setUrl] = useState(() => initial(manual));
  const [version, setVersion] = useState(0);
  const saved = useRef<SavedFocus | null>(null);
  const go = useCallback((next: URL, typing = false) => {
    const form = document.querySelector<HTMLFormElement>('[data-filter-bar="caderno"]');

    saved.current = form && !typing ? captureFocus(form) : null;
    closePopovers(form);
    history.replaceState(history.state, "", next);
    setUrl(next);

    if (!typing) {
      setVersion((value) => value + 1);
    }
  }, []);

  return {
    url,
    version,
    go,
    saved,
    group: url.searchParams.get("colecao") || "all",
    query: url.searchParams.get("busca") ?? "",
  };
}

export function useWiring({ version, go, saved }: FilterState) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const form = holder.current?.querySelector("form");

    if (form && version) {
      restoreFocus(form, saved.current);
    }

    return wire(form ?? null, go);
  }, [version, go, saved]);

  return holder;
}

function initial(manual: boolean) {
  const url = new URL(location.href);

  if (manual && !url.searchParams.has("colecao")) {
    url.searchParams.set("colecao", "review");
  }

  url.searchParams.delete("fila");

  return url;
}

function wire(form: HTMLFormElement | null, go: Go) {
  if (!form) {
    return;
  }

  const controls = new FilterControls(form);
  const follow = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");

    if (link && form.contains(link) && link.pathname === location.pathname) {
      event.preventDefault();
      go(new URL(link.href));
    }
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    go(target(form));
  };
  const type = (event: Event) => {
    if ((event.target as HTMLInputElement).name === "busca") {
      go(target(form, true), true);
    }
  };

  form.addEventListener("click", follow);
  form.addEventListener("submit", submit);
  form.addEventListener("input", type);

  return () => {
    controls.close();
    form.removeEventListener("click", follow);
    form.removeEventListener("submit", submit);
    form.removeEventListener("input", type);
  };
}

function target(form: HTMLFormElement, typing = false) {
  const next = new URL(location.href);
  const data = new FormData(form);
  const query = String(data.get("busca") ?? "").trim();
  const group = typing ? next.searchParams.get("colecao") : data.get("colecao");

  next.search = "";

  if (query) {
    next.searchParams.set("busca", query);
  }

  if (group) {
    next.searchParams.set("colecao", String(group));
  }

  return next;
}
