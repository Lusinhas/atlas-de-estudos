import type { ClearState } from "~/ui/filters";

export function formURL(form: HTMLFormElement, source = form.action) {
  const target = new URL(source);
  target.searchParams.delete("pagina");

  for (const control of form.elements) {
    const name = control.getAttribute("name");
    if (name) {
      target.searchParams.delete(name);
    }
  }

  for (const [key, value] of new FormData(form)) {
    if (typeof value === "string" && value.trim()) {
      target.searchParams.append(key, value.trim());
    }
  }

  return target;
}

const dialogParams = ["acesso", "next"];

export function resultsAddress(source: string | URL) {
  const url = new URL(source);

  for (const name of dialogParams) {
    url.searchParams.delete(name);
  }

  url.searchParams.sort();

  return url.pathname + url.search;
}

export function selectedInstitutions(url: URL) {
  return new Set(
    url.searchParams
      .getAll("instituicoes")
      .flatMap((value) => value.split(","))
      .map((value) => value.trim())
      .filter(Boolean),
  );
}

export function clearInstitutions(url: URL) {
  const cleared = new URL(url);
  cleared.searchParams.delete("instituicoes");
  cleared.searchParams.delete("pagina");

  return cleared;
}

export function clearState(form: HTMLFormElement, url: URL): ClearState {
  const ends = menuNames(form, ".filters-end");
  const controls = form.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
    "input[name], select[name]",
  );
  const counted = Array.from(controls, ({ name, type }) =>
    type === "hidden" || ends.has(name) ? "" : name,
  );
  const chosen = new Set(
    counted.filter(
      (name) => name && url.searchParams.getAll(name).some((value) => value.trim()),
    ),
  );
  const [sole] = chosen;

  if (chosen.size === 1 && menuNames(form, ".filters-facets").has(sole)) {
    return "repeated";
  }

  return chosen.size ? "active" : "empty";
}

function menuNames(form: HTMLFormElement, group: string) {
  const openers = form.querySelectorAll<HTMLElement>(
    `${group} [data-filter-key^="open:"]`,
  );

  return new Set(Array.from(openers, ({ dataset }) => dataset.filterKey?.slice(5)));
}

export function primaryLink(event: MouseEvent) {
  const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

  if (event.button || modified || !(event.target instanceof Element)) {
    return null;
  }

  return event.target.closest("a");
}
