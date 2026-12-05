import type { Question } from "../../data";

export function propositions(q: Question) {
  const items = q.statement?.find((b) => b.type === "subitems")?.items;
  if (!items?.length || !items.every((i) => /^\d+$/.test(i.label))) {
    return [];
  }
  const key = q.metadata?.transcription;
  return key?.correctAssertionCodes?.length || /^\d+\s*\(/.test(q.answer ?? "")
    ? items
    : [];
}

export function sum(codes: string[]) {
  return codes.reduce((n, code) => n + Number(code), 0);
}

export function grade(q: Question, choice: string, self: string): boolean | null {
  if (propositions(q).length) {
    const answer = q.metadata?.transcription?.officialAnswer ?? q.answer;
    return Number(choice) === Number.parseInt(answer ?? "", 10);
  }
  if (q.choices?.length && q.answer?.trim()) {
    return q.answer.trim().toUpperCase() === choice.trim().toUpperCase();
  }
  return self === "correct" ? true : self === "incorrect" ? false : null;
}
