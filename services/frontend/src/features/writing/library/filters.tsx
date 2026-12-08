import type { Label } from "~/features/practice/transport";
import { FilterBar, type Option } from "~/ui/filters";
import { institutionFilter, moreTitle, YearField, yearFilter } from "~/ui/practice";
import type { Section } from "./sections";

interface Props {
  url: URL;
  tab: Section;
  boards: Option[];
  wide: boolean;
  total: string;
}

export function Filters({ url, tab, boards, wide, total }: Props) {
  const facets = wide ? institutionFilter(boards) : [];
  const extras = wide ? yearFilter : [];

  return (
    <FilterBar
      id={`redacoes-${tab.count}`}
      action={tab.path}
      url={url}
      placeholder={tab.search}
      facets={facets}
      extras={extras}
      total={total}
      more={wide && <YearField url={url} />}
      moreTitle={moreTitle(url, facets, extras)}
    />
  );
}

export function boardOptions(boards: Label[]): Option[] {
  return boards.map((board) => ({
    value: board.slug ?? "",
    label: board.shortName ?? "",
  }));
}
