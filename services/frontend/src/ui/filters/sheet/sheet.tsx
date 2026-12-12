import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";
import { anchor, type Facet, sheetId } from "~/ui/filters/model";
import { Group } from "./groups";

interface SheetProps {
  id: string;
  base: URL;
  reset: string;
  facets: Facet[];
  more?: ReactNode;
  moreTitle?: string;
}

export function FilterSheet(props: SheetProps) {
  const sheet = sheetId(props.id);

  return (
    <div
      id={sheet}
      popover="auto"
      className="filters-sheet"
      role="dialog"
      aria-labelledby={`${sheet}-titulo`}
      style={anchor(sheet)}
      data-filter-batch
    >
      <header className="filters-sheet-head">
        <h2 id={`${sheet}-titulo`}>
          <span className="filters-mark">
            <Icon name="adjust" size={20} />
          </span>
          <span className="filters-phone">Filtros</span>
          <span className="filters-desk">{props.moreTitle ?? "Mais filtros"}</span>
        </h2>
        <button
          type="button"
          className="button quiet square"
          popoverTarget={sheet}
          popoverTargetAction="hide"
          aria-label="Fechar filtros"
        >
          <Icon name="close" size={20} />
        </button>
      </header>
      <div className="filters-sheet-body">
        {props.facets.map((facet) => (
          <Group key={facet.name} url={props.base} facet={facet} />
        ))}
        {props.more && <div className="filters-extra">{props.more}</div>}
      </div>
      <footer className="filters-sheet-foot">
        <a
          className="button quiet"
          href={props.reset}
          data-filter-link
          data-filter-reset
          data-filter-key="sheet-reset"
        >
          <Icon name="refresh" size={16} />
          Limpar
        </a>
        <button type="submit" className="button primary">
          <Icon name="check" size={18} />
          Aplicar filtros
        </button>
      </footer>
    </div>
  );
}

export function SheetOpener({ id, count }: { id: string; count: number }) {
  const label = count > 0 ? `Filtros (${count})` : "Filtros";

  return (
    <button
      type="button"
      className="button filters-sheet-open"
      popoverTarget={sheetId(id)}
      aria-label={label}
      data-filter-key="sheet"
    >
      <Icon name="filter" size={16} />
      <span className="filters-sheet-text">
        <span className="filters-sheet-label">Filtros</span>
        {count > 0 && <span className="filters-sheet-count">{count}</span>}
      </span>
    </button>
  );
}
