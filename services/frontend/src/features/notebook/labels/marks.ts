import type { Entry } from "~/features/sync/database";

export function marksOf(group: string, value: Entry["value"]) {
  const marks: [string, string][] = [];

  if (group === "answer" && typeof value.correct === "boolean") {
    marks.push(value.correct ? ["Correta", "correct"] : ["Incorreta", "close"]);
  }

  if (group === "answer" && value.review) {
    marks.push(["Na fila de revisão", "bookmark"]);
  }

  return marks;
}

export function plainTitle(title: string) {
  return title.replace(/\s*·\s*/gu, ", ");
}

export function questionTitle(title: string, exam: unknown) {
  const source = typeof exam === "string" ? exam.trim() : "";

  if (!source || title.includes(source) || !/^Questão\b/u.test(title)) {
    return title;
  }

  return `${source}, ${title}`;
}
