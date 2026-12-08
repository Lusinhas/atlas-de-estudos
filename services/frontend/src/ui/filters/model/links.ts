import { type Applied, type Facet, optionLabel, values } from "./facets";

export function appliedFilters(url: URL, facets: Facet[]): Applied[] {
  return facets.flatMap((facet) =>
    values(url, facet.name).map((raw) => ({
      name: facet.name,
      raw,
      label: facet.label,
      value: optionLabel(facet, raw),
      href: without(url, facet.name, raw),
    })),
  );
}

export function choose(url: URL, facet: Facet, value: string) {
  const current = values(url, facet.name);
  const next = facet.multiple ? toggled(current, value) : [value].filter(Boolean);

  return rewrite(url, facet.name, next);
}

export function without(url: URL, name: string, value?: string) {
  const kept = values(url, name).filter(
    (item) => value !== undefined && item !== value,
  );

  return rewrite(url, name, kept);
}

export function cleared(url: URL, names: string[], kept: string[] = []) {
  const target = new URL(url);
  const removed = ["busca", "pagina", ...names].filter((name) => !kept.includes(name));

  for (const name of removed) {
    target.searchParams.delete(name);
  }

  return address(target);
}

export function address(url: URL) {
  return url.pathname + url.search;
}

function rewrite(url: URL, name: string, kept: string[]) {
  const target = new URL(url);
  target.searchParams.delete(name);
  target.searchParams.delete("pagina");

  for (const item of kept) {
    target.searchParams.append(name, item);
  }

  return address(target);
}

function toggled(current: string[], value: string) {
  if (!value) {
    return [];
  }

  return current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];
}
