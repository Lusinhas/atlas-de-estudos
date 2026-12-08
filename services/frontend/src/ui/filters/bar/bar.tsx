import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";
import {
  anchor,
  appliedFilters,
  cleared,
  type Facet,
  sheetId,
} from "~/ui/filters/model";
import { Chips, Clear, Kept, Search } from "~/ui/filters/parts";
import { FilterSheet, SheetOpener } from "~/ui/filters/sheet";
import { FacetMenu } from "./menu";

export interface FilterBarProps {
  id: string;
  action: string;
  url: URL;
  placeholder: string;
  facets: Facet[];
  extras?: Facet[];
  label?: string;
  total?: ReactNode;
  more?: ReactNode;
  moreTitle?: string;
  keep?: string[];
}

export function FilterBar(props: FilterBarProps) {
  const base = new URL(props.url);
  base.pathname = props.action;
  const described = [...props.facets, ...(props.extras ?? [])];
  const applied = appliedFilters(base, described);
  const query = base.searchParams.get("busca") ?? "";
  const reset = cleared(
    base,
    described.map(({ name }) => name),
  );
  const active = !!applied.length || !!query;
  const sheet = !!props.facets.length || !!props.more;

  return (
    <form
      action={props.action}
      className="filters"
      aria-label={props.label ?? "Filtros"}
      data-catalog-filter
      data-filters
      data-filter-bar={props.id}
    >
      <div className="filters-bar">
        <Search placeholder={props.placeholder} query={query} />
        <Toolbar {...props} base={base} />
        {sheet && <SheetOpener id={props.id} count={applied.length} />}
        <Clear reset={reset} active={active} />
      </div>
      <Chips items={applied} reset={active ? reset : undefined} />
      {sheet && <FilterSheet {...props} base={base} reset={reset} />}
      <Kept url={base} names={props.keep ?? []} />
      <span hidden data-filter-total>
        {props.total}
      </span>
      <p className="visually-hidden" aria-live="polite" data-filter-status />
    </form>
  );
}

function Toolbar(props: FilterBarProps & { base: URL }) {
  const menus = props.facets.filter((facet) => !facet.more);
  const extra = !!props.more || props.facets.some((facet) => facet.more);
  const sheet = sheetId(props.id);

  return (
    <div className="filters-facets">
      {menus.map((facet) => (
        <FacetMenu key={facet.name} id={props.id} url={props.base} facet={facet} />
      ))}
      {extra && (
        <button
          type="button"
          className="button filters-open filters-more"
          popoverTarget={sheet}
          style={anchor(sheet)}
          data-filter-key="more"
        >
          <Icon name="adjust" size={16} />
          {props.moreTitle ?? "Mais filtros"}
        </button>
      )}
    </div>
  );
}
