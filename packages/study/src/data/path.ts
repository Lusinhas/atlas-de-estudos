import type { Lesson } from "./types";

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

export function lessonLink(lesson: Lesson, course?: string) {
  const slug = course ?? lesson.course?.slug ?? lesson.courseSlug;
  const prefix =
    slug === "estrategias-de-prova"
      ? "/treinos/estrategias"
      : `/aulas/${encodeURIComponent(slug ?? "")}`;
  return `${prefix}/${encodeURIComponent(lesson.urlSlug || lesson.slug)}`;
}

export function updated(url: URL, key: string, value?: string | null) {
  const params = new URLSearchParams(url.search);
  params.delete("pagina");
  if (value) {
    params.set(key, value);
  } else {
    params.delete(key);
  }
  return url.pathname + (params.size ? `?${params}` : "");
}

export function groups<T>(items: T[], group: (item: T) => string) {
  const result = new Map<string, T[]>();
  for (const item of items) {
    const key = group(item);
    const list = result.get(key) ?? [];
    list.push(item);
    result.set(key, list);
  }
  return Array.from(result);
}
