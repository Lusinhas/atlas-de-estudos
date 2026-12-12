import type { Label } from "~/features/practice/transport";
import type { Facet, Option } from "~/ui/filters";
import {
  alphabetical,
  facetOptions,
  institutionFilter,
  offered,
  yearFilter,
  yearOrder,
} from "~/ui/practice";

type Groups = Record<string, Label[]>;

export function archiveFacets(groups: Groups, url: URL) {
  const years = yearFilter(facetOptions(groups.years));
  const facets: Facet[] = [
    institutionFilter(facetOptions(groups.institutions)),
    years,
    {
      name: "fases",
      label: "Fase",
      options: alphabetical(facetOptions(groups.phases)),
    },
    {
      name: "tipos",
      label: "Tipo",
      all: "Todos",
      options: kinds(groups.kinds),
    },
  ];

  return [...offered(facets, url), ...yearOrder(years, url)];
}

function kinds(items: Label[] = []): Option[] {
  const options = facetOptions(items);

  return options.length > 1 ? alphabetical(options) : [];
}
