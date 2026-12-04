export const LESSON_KINDS = [
  "base",
  "sub",
  "advanced",
  "exam",
  "extension",
  "unit",
  "strategy",
] as const;
export type LessonKind = (typeof LESSON_KINDS)[number];
type KindMeta = {
  slug: string;
  label: string;
  division: string;
  description: string;
  tone: string;
};

export const LESSON_KIND_META: Record<LessonKind, KindMeta> = {
  base: meta(
    "base",
    "Aula base",
    "Aulas base",
    "Conceitos e exemplos para estudar a unidade.",
    "forest",
  ),
  sub: meta(
    "rapida",
    "Aula rápida",
    "Aulas rápidas",
    "Revisões para consultar em poucos minutos.",
    "sky",
  ),
  advanced: meta(
    "aprofundamento",
    "Problemas avançados",
    "Problemas avançados",
    "Problemas para aprofundar o raciocínio.",
    "clay",
  ),
  exam: meta(
    "prova",
    "Problemas de prova",
    "Problemas de prova",
    "Questões comentadas de diferentes bancas.",
    "ochre",
  ),
  extension: meta(
    "extensao",
    "Extensão",
    "Extensões",
    "Leituras para ampliar o estudo da unidade.",
    "moss",
  ),
  unit: meta(
    "unidade",
    "Guia de unidade",
    "Guias de unidade",
    "Sínteses e mapas para revisar a unidade.",
    "indigo",
  ),
  strategy: meta(
    "estrategia",
    "Estratégia de prova",
    "Estratégias de prova",
    "Técnicas de leitura, resolução e revisão.",
    "plum",
  ),
};

function meta(
  slug: string,
  label: string,
  division: string,
  description: string,
  tone: string,
): KindMeta {
  return { slug, label, division, description, tone };
}
