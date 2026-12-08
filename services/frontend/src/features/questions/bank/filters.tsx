import type { Label } from "~/features/practice/transport";
import { FilterBar } from "~/ui/filters";
import { moreTitle } from "~/ui/practice";
import { bankFacets } from "./facets";

interface Props {
  url: URL;
  facets: Record<string, Label[]>;
  total: string;
}

export function Filters({ url, facets, total }: Props) {
  const described = bankFacets(facets, url);

  return (
    <FilterBar
      id="questoes"
      action="/questoes"
      url={url}
      placeholder="Assunto, enunciado ou banca"
      facets={described}
      total={total}
      moreTitle={moreTitle(url, described)}
    />
  );
}
