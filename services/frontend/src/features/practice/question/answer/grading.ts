import type { Question } from "~/features/practice/question/reader";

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
  if (
    q.metadata?.annulled ||
    q.metadata?.keyDisputed ||
    q.metadata?.transcription?.keyDisputed
  ) {
    return null;
  }

  if (propositions(q).length) {
    const answer = q.metadata?.transcription?.officialAnswer ?? q.answer;
    return Number(choice) === Number.parseInt(answer ?? "", 10);
  }

  if (q.choices?.length) {
    const accepted = acceptedLetters(q);
    return accepted.length ? accepted.includes(choice.trim().toUpperCase()) : null;
  }

  return self === "correct" ? true : self === "incorrect" ? false : null;
}

export function acceptedLetters(q: Question): string[] {
  const answer = q.answer?.trim().toUpperCase() ?? "";

  if (!/^[A-Z](?:\s*[/,]\s*[A-Z])*$/.test(answer)) {
    return [];
  }

  const keys = answer.split(/\s*[/,]\s*/);
  const available = q.choices?.map((item) => item.letter.toUpperCase()) ?? [];

  return keys.every((key) => available.includes(key)) ? keys : [];
}

export function answerKey(q: Question) {
  const codes = q.metadata?.transcription?.correctAssertionCodes;

  if (propositions(q).length && codes?.length) {
    return `${codes.join(" + ")} = ${sum(codes)}`;
  }

  return q.answer;
}
