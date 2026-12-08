export interface Option {
  value: string;
  label: string;
  count?: number;
}

export interface Facet {
  name: string;
  label: string;
  options?: Option[];
  all?: string;
  multiple?: boolean;
  more?: boolean;
  align?: "end";
}

export interface Applied {
  name: string;
  raw: string;
  label: string;
  value: string;
  href: string;
}

export function values(url: URL, name: string) {
  const raw = url.searchParams.getAll(name);
  const parts = name === "busca" ? raw : raw.flatMap((value) => value.split(","));

  return parts.map((value) => value.trim()).filter(Boolean);
}

export function optionLabel(facet: Facet, value: string) {
  return facet.options?.find((option) => option.value === value)?.label ?? value;
}

export function facetChoices(facet: Facet): Option[] {
  return [{ value: "", label: facet.all ?? "Todas" }, ...(facet.options ?? [])];
}

export function longList(facet: Facet) {
  return (facet.options?.length ?? 0) > 8;
}

const counts = new Intl.NumberFormat("pt-BR");

export function formatCount(count: number) {
  return counts.format(count);
}
