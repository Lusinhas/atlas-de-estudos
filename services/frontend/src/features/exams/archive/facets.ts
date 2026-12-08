import type { Exam } from "~/features/exams/booklet";
import type { Catalog, Listing } from "~/features/practice/transport";
import type { Facet, Option } from "~/ui/filters";
import {
  alphabetical,
  caption,
  institutionFilter,
  offered,
  tally,
  yearFilter,
} from "~/ui/practice";

type Sample = Listing<Exam> | null | undefined;

export function archiveFacets(
  catalog: Catalog | null | undefined,
  sample: Sample,
  url: URL,
) {
  const facets: Facet[] = [
    institutionFilter(boards(catalog)),
    yearFilter(years(catalog, sample)),
    {
      name: "fases",
      label: "Fase",
      options: alphabetical(tally(sample, (exam) => exam.phase)),
    },
    {
      name: "tipos",
      label: "Tipo",
      all: "Todos",
      options: kinds(sample),
    },
  ];

  return offered(facets, url);
}

export function boards(catalog: Catalog | null | undefined): Option[] {
  return (catalog?.institutions ?? [])
    .filter(({ examCount }) => (examCount ?? 0) > 0)
    .map((board) => ({
      value: board.slug ?? "",
      label: board.shortName || board.name || board.slug || "",
      count: board.examCount,
    }));
}

function years(catalog: Catalog | null | undefined, sample: Sample): Option[] {
  const counts = new Map(
    tally(sample, (exam) => exam.year).map((o) => [o.value, o.count]),
  );
  const listed = (catalog?.institutions ?? []).flatMap(({ years = [] }) => years);

  return [...new Set(listed.map(String))].map((value) => ({
    value,
    label: value,
    count: counts.get(value),
  }));
}

function kinds(sample: Sample): Option[] {
  const options = tally(sample, (exam) => exam.kind).map((option) => ({
    ...option,
    label: caption(option.value),
  }));

  return options.length > 1 ? alphabetical(options) : [];
}
