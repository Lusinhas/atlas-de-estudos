import { Icon } from "~/ui/elements";
import {
  anchor,
  type Facet,
  menuId,
  optionLabel,
  values,
  without,
} from "~/ui/filters/model";
import { Options } from "./options";

interface MenuProps {
  id: string;
  url: URL;
  facet: Facet;
}

export function FacetMenu({ id, url, facet }: MenuProps) {
  const menu = menuId(id, facet.name);
  const chosen = values(url, facet.name);

  return (
    <div className="filters-facet" data-active={chosen.length ? "" : undefined}>
      <button
        type="button"
        className="button filters-open"
        popoverTarget={menu}
        style={anchor(menu)}
        data-filter-key={`open:${facet.name}`}
      >
        <Caption facet={facet} chosen={chosen} />
        <Icon name="down" size={16} />
      </button>
      {chosen.length > 0 && (
        <a
          className="filters-remove"
          href={without(url, facet.name)}
          aria-label={`Remover filtro ${facet.label}`}
          data-filter-link
          data-filter-key={`remove:${facet.name}`}
        >
          <Icon name="close" size={16} />
        </a>
      )}
      <div id={menu} popover="auto" className="menu filters-menu" style={anchor(menu)}>
        <Options url={url} facet={facet} chosen={chosen} />
      </div>
    </div>
  );
}

function Caption({ facet, chosen }: { facet: Facet; chosen: string[] }) {
  if (!chosen.length && facet.align === "end") {
    return (
      <span className="filters-caption">
        {`${facet.label}: `}
        <strong>{facet.all ?? "Todas"}</strong>
      </span>
    );
  }

  if (!chosen.length) {
    return <span className="filters-caption">{facet.label}</span>;
  }

  const first = optionLabel(facet, chosen[0]);
  const rest = chosen.length > 1 ? ` +${chosen.length - 1}` : "";

  return (
    <span className="filters-caption">
      {`${facet.label}: `}
      <strong>{first + rest}</strong>
    </span>
  );
}
