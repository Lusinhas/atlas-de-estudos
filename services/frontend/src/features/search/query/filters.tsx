import { facets, type Result } from "~/features/search/data";
import {
  appliedFilters,
  Chips,
  Clear,
  FacetMenu,
  FilterSheet,
  Kept,
  SheetOpener,
} from "~/ui/filters";

interface FiltersProps {
  url: URL;
  results: Result[];
  total: number;
}

const id = "busca";

export function Filters({ url, results, total }: FiltersProps) {
  const list = facets(results, url);

  if (!list.length) {
    return null;
  }

  const applied = appliedFilters(url, list);
  const reset = new URL(url);

  reset.searchParams.delete("tipo");
  reset.searchParams.delete("area");

  const back = reset.pathname + reset.search;

  return (
    <form
      action="/busca"
      className="filters search-filters"
      aria-label="Filtrar resultados"
      data-catalog-filter
      data-filters
      data-filter-bar={id}
    >
      <div className="filters-bar">
        <div className="filters-facets">
          {list.map((facet) => (
            <FacetMenu key={facet.name} id={id} url={url} facet={facet} />
          ))}
        </div>
        <SheetOpener id={id} count={applied.length} />
        <Clear reset={back} active={applied.length > 0} />
      </div>
      <Chips items={applied} reset={applied.length ? back : undefined} />
      <FilterSheet id={id} base={url} reset={back} facets={list} moreTitle="Filtros" />
      <Kept url={url} names={["busca"]} />
      <span hidden data-filter-total>
        {total} {total === 1 ? "resultado" : "resultados"}
      </span>
      <p className="visually-hidden" aria-live="polite" data-filter-status />
    </form>
  );
}
