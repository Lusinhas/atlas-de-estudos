import { useRef } from "react";
import { collections } from "./model";

type Props = {
  group: string;
  query: string;
  setGroup: (value: string) => void;
  setQuery: (value: string) => void;
};

export function Filters({ group, query, setGroup, setQuery }: Props) {
  const collection = useRef<HTMLSelectElement>(null);

  function clear() {
    setGroup("all");
    setQuery("");
    collection.current?.focus();
  }

  return (
    <div className="nb-filters">
      <label>
        Coleção
        <select
          ref={collection}
          value={group}
          onChange={(event) => setGroup(event.target.value)}
        >
          {Object.entries(collections).map(([key, label]) => (
            <option value={key} key={key}>
              {label}
            </option>
          ))}
          <optgroup label="Ações">
            <option value="compose">Escrever uma anotação</option>
          </optgroup>
        </select>
      </label>
      <label>
        Procurar no caderno
        <input
          type="search"
          disabled={group === "compose"}
          placeholder="Título ou assunto"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {(query || group !== "all") && (
        <button type="button" className="button" data-clear="active" onClick={clear}>
          Limpar filtros
        </button>
      )}
    </div>
  );
}
