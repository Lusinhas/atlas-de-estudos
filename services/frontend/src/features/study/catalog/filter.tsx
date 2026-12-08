import { type Collection, formats } from "~/features/study/course";
import { libraryFilters } from "~/features/study/routing";
import { type Facet, FilterBar, values } from "~/ui/filters";

type Facets = Collection["facets"];

interface Props {
  url: URL;
  facets: Facets;
  total: string;
}

export function Filter({ url, facets, total }: Props) {
  const address = known(url, facets);

  return (
    <FilterBar
      id="aulas"
      action="/aulas"
      url={address}
      label="Filtrar aulas"
      placeholder="Tema ou título da aula"
      facets={[areas(facets), courses(facets, address), kinds(facets)]}
      total={total}
    />
  );
}

function known(url: URL, facets: Facets) {
  const address = new URL(url);
  address.search = libraryFilters(url).toString();
  const choices: Record<string, string[]> = {
    area: facets.areas.map((facet) => facet.area),
    curso: facets.courses.map((course) => course.slug),
    formato: facets.kinds.map((facet) => facet.kind),
  };

  for (const [name, list] of Object.entries(choices)) {
    const kept = values(address, name).filter((value) => list.includes(value));
    address.searchParams.delete(name);

    if (kept.length) {
      address.searchParams.set(name, kept.join(","));
    }
  }

  return address;
}

function areas(facets: Facets): Facet {
  const options = facets.areas
    .filter((facet) => facet.area)
    .map((facet) => ({
      value: facet.area,
      label: facet.name || facet.area,
      count: facet.count,
    }));

  return { name: "area", label: "Área", all: "Todas as áreas", options };
}

function courses(facets: Facets, url: URL): Facet {
  const area = url.searchParams.get("area");
  const chosen = url.searchParams.get("curso");
  const options = facets.courses
    .filter((course) => !area || course.area === area || course.slug === chosen)
    .map((course) => ({
      value: course.slug,
      label: course.title,
      count: course.count,
    }));

  return { name: "curso", label: "Disciplina", all: "Todas as disciplinas", options };
}

function kinds(facets: Facets): Facet {
  const options = facets.kinds.map(({ kind, count }) => ({
    value: kind,
    label: formats[kind] ?? kind,
    count,
  }));

  return { name: "formato", label: "Formato", all: "Todos os formatos", options };
}
