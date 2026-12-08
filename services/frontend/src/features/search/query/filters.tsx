import { facets, type Result } from "~/features/search/data";
import { FilterBar, formatCount } from "~/ui/filters";

interface FiltersProps {
  url: URL;
  results: Result[];
  total: number;
}

export function Filters({ url, results, total }: FiltersProps) {
  const list = facets(results, url);

  if (!list.length) {
    return null;
  }

  return (
    <FilterBar
      id="busca"
      action="/busca"
      url={url}
      placeholder=""
      search={false}
      facets={list}
      label="Filtrar resultados"
      moreTitle="Filtros"
      keep={["busca"]}
      total={`${formatCount(total)} ${total === 1 ? "resultado" : "resultados"}`}
    />
  );
}
