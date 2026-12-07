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
          <Icon name="close" size={16} />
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
          data-clear="active"
          data-filter-link
          data-filter-key="sheet-reset"
        >
          Limpar
        </a>
        <button type="submit" className="button primary">
          Aplicar
        </button>
      </footer>
    </div>
  );
}

export function SheetOpener({ id, count }: { id: string; count: number }) {
  return (
    <button
      type="button"
      className="button filters-sheet-open"
      popoverTarget={sheetId(id)}
      data-filter-key="sheet"
    >
      <Icon name="filter" size={16} />
      {count > 0 ? `Filtros (${count})` : "Filtros"}
    </button>
  );
}
