import type { Exam } from "~/features/exams";
import type { Block } from "~/ui/practice/reading";
import { excerpt } from "~/ui/text";

const words: Record<string, string> = {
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

export function examTitle(exam: Exam) {
  const { shortName, name } = exam.institution;

  return `${shortName || name || ""} ${exam.year}`.trim();
}

export function bookletName(exam: Exam) {
  return caption(exam.booklet) || exam.title;
}

export function webAddress(href?: string) {
  return href && /^https?:\/\//i.test(href) ? href : undefined;
}

export function snippet(text: string, limit = 230) {
  const preview = excerpt(text, { limit });
  const math = preview.match(/\\(?:[[(]|[A-Za-z]+)|\$/);

  if (math?.index && /^\\[A-Za-z]/.test(math[0])) {
    return `${preview.slice(0, math.index).trimEnd()}…`;
  }

  return preview;
}

export function statementExcerpt(preview?: string, blocks: Block[] = []) {
  const text = preview || blocks.map((block) => block.text ?? "").join(" ");
  const plain = text.replace(/\s+/g, " ").trim();

  return plain ? snippet(plain, 120) : undefined;
}
