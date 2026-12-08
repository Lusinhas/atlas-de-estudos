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

export function clearState(params: URLSearchParams, names: string[]) {
  return names.some((name) => params.getAll(name).some((value) => value.trim()))
    ? "active"
    : "empty";
}

export function primaryLink(event: MouseEvent) {
  const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

  if (event.button || modified || !(event.target instanceof Element)) {
    return null;
  }

  return event.target.closest("a");
}
