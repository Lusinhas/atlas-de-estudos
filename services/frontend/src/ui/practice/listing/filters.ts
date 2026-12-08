import { appliedFilters, type Facet, type Option, values } from "~/ui/filters";

interface Sample<T> {
  items: T[];
  total: number;
}

export function tally<T>(
  sample: Sample<T> | null | undefined,
  read: (item: T) => unknown,
) {
  const counts = new Map<string, number>();
  const complete = !!sample && sample.total <= sample.items.length;

  for (const item of sample?.items ?? []) {
    const value = String(read(item) ?? "").trim();

    if (value) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }

  return [...counts].map(
    ([value, count]): Option => ({
      value,
      label: value,
      count: complete ? count : undefined,
    }),
  );
}

export function alphabetical(options: Option[]) {
  return [...options].sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
}

export function institutionFilter(options: Option[]): Facet {
  return {
    name: "instituicoes",
    label: "Instituição",
    multiple: true,
    options: alphabetical(options),
  };
}

export function yearFilter(options: Option[]): Facet {
  return {
    name: "anos",
    label: "Ano",
    all: "Todos",
    multiple: true,
    options: [...options].sort((a, b) => Number(b.value) - Number(a.value)),
  };
}

export function offered(facets: Facet[], url: URL) {
  return facets.filter(
    ({ name, options }) => options?.length || values(url, name).length,
  );
}

export function moreTitle(url: URL, facets: Facet[]) {
  const count = appliedFilters(
    url,
    facets.filter((facet) => facet.more),
  ).length;

  return count ? `Mais filtros (${count})` : "Mais filtros";
}
