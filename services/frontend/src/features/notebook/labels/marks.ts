import type { Entry } from "~/features/notebook/database";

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
