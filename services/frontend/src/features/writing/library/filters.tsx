import type { Label } from "~/features/practice/transport";
import { type Facet, FilterBar } from "~/ui/filters";
import {
  alphabetical,
  facetOptions,
  institutionFilter,
  offered,
  yearFilter,
  yearOrder,
} from "~/ui/practice";
import type { Section } from "./sections";

type Groups = Record<string, Label[]>;

interface Props {
  url: URL;
  tab: Section;
  facets: Groups;
  total: string;
}

export function Filters({ url, tab, facets, total }: Props) {
  return (
    <FilterBar
      id={`redacoes-${tab.count}`}
      action={tab.path}
      url={url}
      placeholder={tab.search}
      facets={collectionFacets(tab, facets, url)}
      total={total}
    />
  );
}

function collectionFacets(tab: Section, groups: Groups, url: URL): Facet[] {
  if (tab.count === "repertoires") {
    return [];
  }

  const years = yearFilter(facetOptions(groups.years));
  const first = tab.count === "prompts" ? prompts(groups) : boards(groups);

  return [...offered([first, years], url), ...yearOrder(years, url)];
}

function prompts(groups: Groups) {
  return institutionFilter(facetOptions(groups.institutions));
}

function boards(groups: Groups): Facet {
  return {
    name: "bancas",
    label: "Banca",
    multiple: true,
    options: alphabetical(facetOptions(groups.boards)),
  };
}
