import { appliedFilters, type Facet, Field, type Option } from "~/ui/filters";

export const yearFilter: Facet[] = [{ name: "anos", label: "Ano" }];

export function institutionFilter(options: Option[]): Facet[] {
  if (!options.length) {
    return [];
  }

  return [
    {
      name: "instituicoes",
      label: "Instituição",
      multiple: true,
      options,
    },
  ];
}

export function YearField({ url }: { url: URL }) {
  const year = url.searchParams.get("anos");

  return <Field label="Ano" name="anos" placeholder="Todos" initial={year} />;
}

export function moreTitle(url: URL, facets: Facet[], extras: Facet[] = []) {
  const hidden = [...facets.filter((facet) => facet.more), ...extras];
  const count = appliedFilters(url, hidden).length;

  return count ? `Mais filtros (${count})` : "Mais filtros";
}
