import type { Lesson } from "~/features/reading/publication";
import type { Course } from "./outline";

interface Facet {
  count?: number;
}

export interface Collection {
  items: Lesson[];
  total: number;
  page: number;
  pageSize: number;
  facets: {
    courses: Course[];
    kinds: (Facet & { kind: string })[];
    areas: (Facet & { area: string })[];
  };
}

export const areas = dictionary({
  humanas: "Ciências Humanas",
  linguagens: "Linguagens",
  matematica: "Matemática",
  natureza: "Ciências da Natureza",
});

export const kinds = dictionary({
  advanced: "Aprofundamento",
  base: "Aula base",
  exam: "Problemas de prova",
  extension: "Extensão",
  sub: "Aprofundamento da unidade",
  unit: "Guia de unidade",
  strategy: "Estratégia de prova",
});

export function dictionary(entries: Record<string, string>): Record<string, string> {
  return Object.assign(Object.create(null), entries);
}

export function lessonLabel(lessons: Lesson[], strategy?: boolean) {
  const [single, plural] = strategy ? ["estratégia", "estratégias"] : ["aula", "aulas"];
  const label = lessons.length === 1 ? single : plural;
  const base =
    !strategy && lessons.length > 0 && lessons.every((l) => l.kind === "base");

  return base ? `${label} base` : label;
}
