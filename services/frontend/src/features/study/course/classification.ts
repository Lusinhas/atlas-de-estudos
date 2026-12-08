import type { Lesson } from "~/features/reading/publication";
import type { EmblemIcon } from "~/ui/emblem";
import type { Course } from "./outline";

interface Facet {
  count?: number;
}

export interface AreaFacet extends Facet {
  area: string;
  name?: string;
  icon?: EmblemIcon | null;
}

export interface Collection {
  items: Lesson[];
  total: number;
  page: number;
  pageSize: number;
  facets: {
    courses: Course[];
    kinds: (Facet & { kind: string })[];
    areas: AreaFacet[];
  };
}

export const kinds = dictionary({
  advanced: "Aprofundamento",
  base: "Aula base",
  exam: "Problemas de prova",
  extension: "Extensão",
  sub: "Aprofundamento da unidade",
  unit: "Guia de unidade",
  strategy: "Estratégia de prova",
});

export const formats = dictionary({
  base: "Aulas",
  unit: "Aberturas de unidade",
  sub: "Aprofundamentos da unidade",
  advanced: "Aprofundamentos",
  extension: "Materiais complementares",
  exam: "Problemas de prova",
  strategy: "Estratégias de prova",
});

export function dictionary(entries: Record<string, string>): Record<string, string> {
  return Object.assign(Object.create(null), entries);
}

export function lessonLabel(lessons: Lesson[], strategy?: boolean) {
  const [single, plural] = strategy ? ["estratégia", "estratégias"] : ["aula", "aulas"];

  return lessons.length === 1 ? single : plural;
}
