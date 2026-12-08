import { Icon } from "~/ui/elements";
import { anchor, sheetId } from "~/ui/filters/model";
import type { FilterBarProps } from "./bar";
import { FacetMenu } from "./menu";

export function Toolbar(props: FilterBarProps & { base: URL }) {
  const menus = props.facets.filter((facet) => !facet.more && !facet.align);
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

export function End(props: FilterBarProps & { base: URL }) {
  const ends = props.facets.filter(({ align }) => align === "end");

  if (!ends.length) {
    return null;
  }

  return (
    <div className="filters-end">
      {ends.map((facet) => (
        <FacetMenu key={facet.name} id={props.id} url={props.base} facet={facet} />
      ))}
    </div>
  );
}
