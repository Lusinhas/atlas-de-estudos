import { Settle } from "~/ui/elements";
import { FilterBar } from "~/ui/filters";
import { type FilterState, useWiring } from "./state";

type Props = {
  filter: FilterState;
  options: Record<string, string>;
  counts: Record<string, number>;
  shown: number;
};

export function Filters({ filter, options, counts, shown }: Props) {
  const holder = useWiring(filter);
  const choices = Object.entries(options)
    .filter(([value]) => value !== "all")
    .map(([value, label]) => ({ value, label, count: counts[value] }));
  const facet = {
    name: "colecao",
    label: "Coleção",
    all: options.all,
    options: choices,
  };

  const active = !!filter.query || filter.group !== "all";

  return (
    <div ref={holder} className="nb-filters">
      <Settle state={active}>
        <FilterBar
          key={filter.version}
          id="caderno"
          action="/caderno"
          url={filter.url}
          label="Filtrar registros"
          placeholder="Título ou assunto"
          facets={[facet]}
          total={shown === 1 ? "1 registro" : `${shown} registros`}
        />
      </Settle>
    </div>
  );
}
