import type { Label, Listing } from "~/features/practice/transport";
import type { Essay, Model, Reference } from "~/features/writing/reader";
import { type Facet, FilterBar, type Option } from "~/ui/filters";
import {
  alphabetical,
  institutionFilter,
  offered,
  tally,
  yearFilter,
} from "~/ui/practice";
import type { Section } from "./sections";

type Sample = Listing<Essay | Model | Reference> | null | undefined;

interface Props {
  url: URL;
  tab: Section;
  boards: Label[];
  sample: Sample;
  total: string;
}

export function Filters({ url, tab, boards, sample, total }: Props) {
  return (
    <FilterBar
      id={`redacoes-${tab.count}`}
      action={tab.path}
      url={url}
      placeholder={tab.search}
      facets={offered(collectionFacets(tab, boards, sample), url)}
      total={total}
    />
  );
}

function collectionFacets(tab: Section, boards: Label[], sample: Sample): Facet[] {
  const years = yearFilter(tally(sample, (item) => ("year" in item ? item.year : "")));

  if (tab.count === "prompts") {
    return [institutionFilter(institutions(boards, sample)), years];
  }

  if (tab.count !== "models") {
    return [];
  }

  const names = tally(sample, (item) => ("board" in item ? item.board : ""));
  const bank: Facet = {
    name: "bancas",
    label: "Banca",
    multiple: true,
    options: alphabetical(names),
  };

  return [bank, years];
}

function institutions(boards: Label[], sample: Sample): Option[] {
  if (!sample || sample.total > sample.items.length) {
    return boards.map((board) => ({
      value: board.slug ?? "",
      label: board.shortName ?? "",
    }));
  }

  const names = new Map(
    sample.items
      .map((item) => ("institution" in item ? item.institution : {}))
      .map((board) => [board.slug, board.shortName]),
  );
  const counted = tally(sample, (item) =>
    "institution" in item ? item.institution.slug : "",
  );

  return counted.map((option) => ({
    ...option,
    label: names.get(option.value) ?? option.value,
  }));
}
