import type { Exam } from "~/features/practice/catalog/exams";

import { excerpt } from "~/ui/text";

const words: Record<string, string> = {
  linguagens: "Linguagens",
  humanas: "Ciências Humanas",
  natureza: "Ciências da Natureza",
  matematica: "Matemática",
  medio: "Média",
  facil: "Fácil",
  dificil: "Difícil",
  discursiva: "Discursiva",
  objetiva: "Objetiva",
  somatoria: "Somatória",
};

export function caption(value?: string) {
  if (!value) {
    return "";
  }

  return value
    .split(" · ")
    .map((part) => words[part] ?? part.charAt(0).toUpperCase() + part.slice(1))
    .join(" · ");
}

export function formatCount(value: number) {
  return value.toLocaleString("pt-BR");
}

export function examLink(exam: Exam) {
  return (
    "/provas/" +
    encodeURIComponent(exam.institution.slug ?? "") +
    "/" +
    exam.year +
    "?" +
    new URLSearchParams({ caderno: exam.id })
  );
}

export function snippet(text: string, limit = 185) {
  return excerpt(text, { limit, minimumSentence: 60 });
}
