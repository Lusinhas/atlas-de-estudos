import type { Label } from "~/features/practice/transport";
import { appliedFilters, type Facet, type Option, values } from "~/ui/filters";
import { caption } from "~/ui/practice/layout";

const oldest: Option = { value: "antigas", label: "Mais antigas" };

export function facetOptions(items: Label[] = []): Option[] {
  return items.map((item) => {
    const value = String(
      item.slug ??
        item.value ??
        item.year ??
        item.area ??
        item.difficulty ??
        item.kind ??
        "",
    );

    return {
      value,
      label: item.shortName || item.name || caption(value),
      count: item.count,
    };
  });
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

export function orderFilter(extra: Option[] = []): Facet {
  return {
    name: "ordem",
    label: "Ordenar",
    all: "Mais recentes",
    align: "end",
    options: [oldest, ...extra],
  };
}

export function yearOrder(years: Facet, url: URL) {
  const spread = (years.options?.length ?? 0) > 1;

  return spread || values(url, "ordem").length ? [orderFilter()] : [];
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
