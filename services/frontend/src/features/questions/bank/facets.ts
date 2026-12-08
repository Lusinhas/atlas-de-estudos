import type { Label } from "~/features/practice/transport";
import { type Facet, type Option, values } from "~/ui/filters";
import { caption } from "~/ui/practice";

interface Source {
  name: string;
  label: string;
  key: string;
  all?: string;
  more?: boolean;
}

const sources: Source[] = [
  { name: "instituicoes", label: "Banca", key: "institutions" },
  { name: "anos", label: "Ano", key: "years", all: "Todos" },
  { name: "areas", label: "Área", key: "areas", more: true },
  { name: "assuntos", label: "Assunto", key: "subjects", all: "Todos", more: true },
  { name: "tipos", label: "Tipo", key: "kinds", all: "Todos", more: true },
  { name: "fases", label: "Fase", key: "phases", more: true },
  { name: "dificuldades", label: "Dificuldade", key: "difficulties", more: true },
];

const solved: Facet = {
  name: "comResolucao",
  label: "Resolução",
  more: true,
  options: [{ value: "true", label: "Com resolução" }],
};

const order: Facet = {
  name: "ordem",
  label: "Ordenação",
  all: "Mais recentes",
  more: true,
  options: [
    { value: "antigas", label: "Mais antigas" },
    { value: "dificuldade", label: "Mais fáceis primeiro" },
  ],
};

export function bankFacets(facets: Record<string, Label[]>, url: URL): Facet[] {
  const described = sources.map(
    ({ key, ...source }): Facet => ({
      ...source,
      multiple: source.name === "instituicoes",
      options: facetOptions(key, facets[key]),
    }),
  );
  const offered = described.filter(
    ({ name, options }) => options?.length || values(url, name).length,
  );

  return [...offered, solved, order];
}

function facetOptions(key: string, items: Label[] = []): Option[] {
  return items.filter((item) => key !== "kinds" || item.kind !== "redacao").map(option);
}

function option(item: Label): Option {
  const value = String(
    item.slug ??
      item.value ??
      item.year ??
      item.area ??
      item.difficulty ??
      item.kind ??
      "",
  );

  return {
    value,
    label: item.shortName ?? item.name ?? caption(value),
    count: item.count,
  };
}
