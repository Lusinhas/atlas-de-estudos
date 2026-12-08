import type { Institution } from "~/features/practice/transport";
import { FilterBar } from "~/ui/filters";
import { institutionFilter, moreTitle, YearField, yearFilter } from "~/ui/practice";

interface Props {
  url: URL;
  boards: Institution[];
  total: string;
}

export function Filters({ url, boards, total }: Props) {
  const options = boards.map(({ slug, shortName }) => ({
    value: slug,
    label: shortName || slug,
  }));
  const facets = institutionFilter(options);

  return (
    <FilterBar
      id="provas"
      action="/provas"
      url={url}
      placeholder="Título, edição ou caderno"
      facets={facets}
      extras={yearFilter}
      total={total}
      more={<YearField url={url} />}
      moreTitle={moreTitle(url, facets, yearFilter)}
    />
  );
}
