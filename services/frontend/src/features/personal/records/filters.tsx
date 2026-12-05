import { useId } from "react";

import { Button } from "@/ui";

import { collections } from "../notebook/entries";

type FilterProps = {
  group: string;
  filter: string;
  setGroup: (value: string) => void;
  setFilter: (value: string) => void;
  reset: () => void;
};

export function Filters({ group, filter, setGroup, setFilter, reset }: FilterProps) {
  const id = useId();

  return (
    <div className="finder">
      <div className="field">
        <label htmlFor={id}>Coleção</label>
        <select
          id={id}
          value={group}
          onChange={(event) => setGroup(event.target.value)}
        >
          <option value="all">Todas as coleções</option>
          <option value="review">Fila de revisão</option>
          {Object.entries(collections)
            .filter(([key]) => key !== "setting")
            .map(([key, text]) => (
              <option key={key} value={key}>
                {text}
              </option>
            ))}
        </select>
      </div>
      <label className="field">
        Procurar no caderno
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Título ou assunto"
        />
      </label>
      {(group !== "all" || filter !== "") && (
        <Button variant="light" onClick={reset}>
          Limpar filtros
        </Button>
      )}
    </div>
  );
}
