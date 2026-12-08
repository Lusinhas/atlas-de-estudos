import type { ReactNode } from "react";
import { appliedFilters, cleared, type Facet } from "~/ui/filters/model";
import { Chips, Clear, Kept, Search } from "~/ui/filters/parts";
import { FilterSheet, SheetOpener } from "~/ui/filters/sheet";
import { End, Toolbar } from "./groups";

export interface FilterBarProps {
  id: string;
  action: string;
  url: URL;
  placeholder?: string;
  search?: boolean;
  facets: Facet[];
  extras?: Facet[];
  label?: string;
  total?: ReactNode;
  more?: ReactNode;
  moreTitle?: string;
  keep?: string[];
}

const hintRoom = 18;

export function FilterBar(props: FilterBarProps) {
  const base = new URL(props.url);
  base.pathname = props.action;
  const filters = props.facets.filter(({ align }) => align !== "end");
  const described = [...filters, ...(props.extras ?? [])];
  const applied = appliedFilters(base, described);
  const query = props.search === false ? "" : (base.searchParams.get("busca") ?? "");
  const reset = cleared(
    base,
    described.map(({ name }) => name),
    props.keep,
  );
  const active = !!applied.length || !!query;
  const sheet = !!props.facets.length || !!props.more;
  const narrow = (props.placeholder ?? "").length > hintRoom;

  return (
    <form
      action={props.action}
      className="filters"
      aria-label={props.label ?? "Filtros"}
      data-catalog-filter
      data-filters
      data-filter-bar={props.id}
      data-narrow={narrow ? "" : undefined}
    >
      <div className="filters-bar">
        {props.search !== false && (
          <Search placeholder={props.placeholder ?? ""} query={query} />
        )}
        <Toolbar {...props} base={base} />
        {sheet && <SheetOpener id={props.id} count={applied.length} />}
        <Clear reset={reset} active={active} />
        <End {...props} base={base} />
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
