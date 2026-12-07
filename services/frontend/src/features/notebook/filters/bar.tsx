import type { RefObject } from "react";
import { Icon } from "~/ui/elements";
import { Sheet } from "./sheet";

export interface FilterProps {
  options: Record<string, string>;
  group: string;
  query: string;
  shown: number;
  setGroup: (value: string) => void;
  setQuery: (value: string) => void;
  field: RefObject<HTMLInputElement | null>;
}

export function Filters(props: FilterProps) {
  const { options, group, query, setGroup, setQuery, field } = props;

  return (
    <div className="nb-filters">
      <label className="nb-search">
        <span className="visually-hidden">Buscar no caderno</span>
        <Icon name="search" size={16} />
        <input
          ref={field}
          type="search"
          placeholder="Título ou assunto"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <label className="nb-filter">
        <span className="label">Coleção</span>
        <select value={group} onChange={(event) => setGroup(event.target.value)}>
          {Object.entries(options).map(([key, label]) => (
            <option value={key} key={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="button nb-filter-open"
        popoverTarget="nb-filtros"
      >
        <Icon name="filter" size={16} />
        Filtros
        {group !== "all" && <span className="count">1</span>}
      </button>
      <Sheet {...props} />
    </div>
  );
}
