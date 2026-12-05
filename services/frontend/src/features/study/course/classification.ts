import type { Lesson } from "~/features/study/reader/publication";
import type { Course } from "./outline";

export interface Collection {
  items: Lesson[];
  total: number;
  page: number;
  pageSize: number;
  facets: {
    courses: Course[];
    kinds: { kind: string }[];
    areas: { area: string }[];
  };
}

export const areas: Record<string, string> = {
  humanas: "Ciências Humanas",
  linguagens: "Linguagens",
  matematica: "Matemática",
  natureza: "Ciências da Natureza",
};

export const kinds: Record<string, string> = {
  advanced: "Aprofundamento",
  base: "Aula base",
  exam: "Problemas de prova",
  extension: "Extensão",
  sub: "Aprofundamento da unidade",
  unit: "Guia de unidade",
  strategy: "Estratégia de prova",
};
