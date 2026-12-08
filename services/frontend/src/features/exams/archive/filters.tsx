import type { Exam } from "~/features/exams/booklet";
import type { Catalog, Listing } from "~/features/practice/transport";
import { FilterBar } from "~/ui/filters";
import { archiveFacets } from "./facets";

interface Props {
  url: URL;
  catalog?: Catalog | null;
  sample?: Listing<Exam> | null;
  total: string;
}

export function Filters({ url, catalog, sample, total }: Props) {
  return (
    <FilterBar
      id="provas"
      action="/provas"
      url={url}
      placeholder="Título, edição ou caderno"
      facets={archiveFacets(catalog, sample, url)}
      total={total}
    />
  );
}
