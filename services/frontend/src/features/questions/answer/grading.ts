import type { Question } from "~/features/questions/reader";

interface Key {
  label: string;
  terms?: string;
  total?: number;
}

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
    const total = sumKey(q)?.total;
    return total === undefined ? null : Number(choice) === total;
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

export function answerKey(q: Question): Key | undefined {
  if (propositions(q).length) {
    return sumKey(q);
  }

  if (q.choices?.length && q.answer) {
    return { label: q.answer };
  }
}

function sumKey(q: Question): Key | undefined {
  const key = q.metadata?.transcription;
  const printed = key?.officialAnswer?.trim() || q.answer?.trim();
  const official = Number.parseInt(printed ?? "", 10);
  const codes = key?.correctAssertionCodes ?? [];
  const calculated = codes.length ? sum(codes) : undefined;

  if (printed && Number.isFinite(official) && calculated !== official) {
    return { label: printed, total: official };
  }

  if (calculated !== undefined && Number.isFinite(calculated)) {
    return { label: String(calculated), terms: codes.join(" + "), total: calculated };
  }
}
