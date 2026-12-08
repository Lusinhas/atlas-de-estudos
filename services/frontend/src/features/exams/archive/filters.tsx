import type { Label } from "~/features/practice/transport";
import { FilterBar } from "~/ui/filters";
import { archiveFacets } from "./facets";

interface Props {
  url: URL;
  facets: Record<string, Label[]>;
  total: string;
}

export function Filters({ url, facets, total }: Props) {
  return (
    <FilterBar
      id="provas"
      action="/provas"
      url={url}
      placeholder="Título, edição ou caderno"
      facets={archiveFacets(facets, url)}
      total={total}
    />
  );
}
