import { Icon } from "~/ui/elements";
import {
  choose,
  type Facet,
  facetChoices,
  formatCount,
  longList,
  type Option,
} from "~/ui/filters/model";

interface OptionsProps {
  url: URL;
  facet: Facet;
  chosen: string[];
}

export function Options({ url, facet, chosen }: OptionsProps) {
  const long = longList(facet);
  const subject = facet.label.toLowerCase();

  return (
    <>
      {long && (
        <input
          type="search"
          className="filters-find"
          placeholder={`Buscar ${subject}`}
          aria-label={`Buscar opção de ${subject}`}
          autoComplete="off"
          hidden
          data-filter-find
        />
      )}
      <ul className="filters-options" aria-label={facet.label} data-filter-list>
        {facetChoices(facet).map((option) => (
          <Item key={option.value || "todas"} {...{ url, facet, option, chosen }} />
        ))}
      </ul>
      {long && (
        <p className="filters-none" hidden data-filter-none>
          Nenhuma opção encontrada.
        </p>
      )}
    </>
  );
}

function Item({ url, facet, option, chosen }: OptionsProps & { option: Option }) {
  const selected = option.value ? chosen.includes(option.value) : chosen.length === 0;

  return (
    <li>
      <a
        className="menu-item filters-option"
        href={choose(url, facet, option.value)}
        aria-current={selected ? "true" : undefined}
        data-filter-link
      >
        <Icon name="check" size={16} />
        <span className="filters-label">{option.label}</span>
        {option.count !== undefined && (
          <span className="filters-count">{formatCount(option.count)}</span>
        )}
      </a>
    </li>
  );
}
