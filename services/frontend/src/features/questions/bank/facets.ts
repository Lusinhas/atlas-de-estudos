import type { Label } from "~/features/practice/transport";
import type { Facet } from "~/ui/filters";
import { facetOptions, offered, orderFilter } from "~/ui/practice";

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
  { name: "areas", label: "Área", key: "areas" },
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

const order = orderFilter([{ value: "dificuldade", label: "Mais fáceis primeiro" }]);

export function bankFacets(facets: Record<string, Label[]>, url: URL): Facet[] {
  const described = sources.map(
    ({ key, ...source }): Facet => ({
      ...source,
      multiple: ["instituicoes", "anos"].includes(source.name),
      options: bankOptions(key, facets[key]),
    }),
  );

  return [...offered(described, url), solved, order];
}

function bankOptions(key: string, items: Label[] = []) {
  const shown = items.filter((item) => key !== "kinds" || item.kind !== "redacao");

  return facetOptions(shown);
}
