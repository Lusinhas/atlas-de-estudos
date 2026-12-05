import type { Exam } from "~/features/practice/catalog/exams";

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

  return words[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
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
  const sentence = text.match(/^(.+?[.!?])(?:\s|$)/)?.[1];

  if (sentence && sentence.length >= 60 && sentence.length <= limit) {
    return sentence;
  }

  if (text.length <= limit) {
    return text;
  }

  return `${text
    .slice(0, limit)
    .trimEnd()
    .replace(/\s+\S*$/, "")}…`;
}
