import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type Facet, FilterBar, type FilterBarProps } from "~/ui/filters";

export const subjects = Array.from({ length: 9 }, (_, index) => ({
  value: `disciplina-${index}`,
  label: `Disciplina ${index}`,
}));
export const facets: Facet[] = [
  {
    name: "area",
    label: "Área",
    options: [{ value: "matematica", label: "Matemática", count: 3 }],
  },
  { name: "curso", label: "Disciplina", options: subjects },
  { name: "ordem", label: "Ordem", more: true, options: [] },
];

export function render(search: string, extra: Partial<FilterBarProps> = {}) {
  const props: FilterBarProps = {
    id: "aulas",
    action: "/aulas",
    url: new URL(`https://atlas.test/aulas${search}`),
    placeholder: "Tema ou título da aula",
    facets,
    ...extra,
  };

  return renderToStaticMarkup(createElement(FilterBar, props));
}
