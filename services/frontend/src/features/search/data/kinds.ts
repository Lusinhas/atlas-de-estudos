import type { Facet } from "~/ui/filters/model";
import type { Result } from "./result";

export interface Kind {
  key: string;
  label: string;
  category: string;
  section: string;
}

export const kinds: readonly Kind[] = [
  { key: "aulas", label: "Aulas", category: "Aulas", section: "study" },
  { key: "questoes", label: "Questões", category: "Questões", section: "questions" },
  { key: "redacoes", label: "Redações", category: "Redações", section: "writing" },
  {
    key: "estrategias",
    label: "Estratégias de prova",
    category: "Estratégias de prova",
    section: "training",
  },
];

export function chosen(url: URL) {
  const kind = kinds.find((item) => item.key === url.searchParams.get("tipo"));
  const area = url.searchParams.get("area")?.trim() || undefined;

  return { kind, area };
}

export function narrowed(results: Result[], url: URL) {
  const { kind, area } = chosen(url);

  return results.filter((item) => matches(item, kind, area));
}

export function facets(results: Result[], url: URL): Facet[] {
  const { kind, area } = chosen(url);
  const typed = results.filter((item) => matches(item, kind, undefined));
  const placed = results.filter((item) => matches(item, undefined, area));
  const types = kinds.map((item) => ({
    value: item.key,
    label: item.label,
    count: placed.filter((entry) => entry.category === item.category).length,
  }));

  const list: Facet[] = [
    { name: "tipo", label: "Tipo", all: "Todos os tipos", options: types.filter(used) },
    { name: "area", label: "Área", all: "Todas as áreas", options: areas(typed) },
  ];

  return list.filter((facet) => useful(facet, url));
}

function areas(results: Result[]) {
  const names = new Map<string, string>();

  for (const item of results) {
    if (item.area) {
      names.set(item.area.slug, item.area.name);
    }
  }

  return [...names].map(([value, label]) => ({
    value,
    label,
    count: results.filter((item) => item.area?.slug === value).length,
  }));
}

function matches(item: Result, kind?: Kind, area?: string) {
  return (
    (!kind || item.category === kind.category) && (!area || item.area?.slug === area)
  );
}

function used(option: { count: number }) {
  return option.count > 0;
}

function useful(facet: Facet, url: URL) {
  return (facet.options?.length ?? 0) > 1 || url.searchParams.has(facet.name);
}
