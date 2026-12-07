import type { RefObject } from "react";
import { AtlasIcon, Icon } from "~/ui/elements";
import { collections } from "./model";

type Props = {
  group: string;
  query: string;
  setGroup: (value: string) => void;
  setQuery: (value: string) => void;
  field: RefObject<HTMLSelectElement | null>;
};

export function Filters({ group, query, setGroup, setQuery, field }: Props) {
  return (
    <div className="nb-filters">
      <label>
        <span className="label">Coleção</span>
        <select
          ref={field}
          value={group}
          onChange={(event) => setGroup(event.target.value)}
        >
          {Object.entries(collections).map(([key, label]) => (
            <option value={key} key={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Procurar no caderno</span>
        <span className="nb-search">
          <AtlasIcon name="search" size={16} />
          <input
            type="search"
            placeholder="Título ou assunto"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </span>
      </label>
    </div>
  );
}

type Summary = { count: number; filtered: boolean; clear: () => void };

export function Count({ count, filtered, clear }: Summary) {
  return (
    <div className="nb-count" data-empty={count ? undefined : true}>
      <p role="status">
        {count
          ? `${count} ${count === 1 ? "registro" : "registros"}`
          : "Nenhum registro corresponde à seleção."}
      </p>
      {filtered && (
        <button
          type="button"
          className="button small quiet"
          data-clear="active"
          onClick={clear}
        >
          <Icon name="close" size={16} />
          Limpar filtros
        </button>
      )}
    </div>
  );
}
