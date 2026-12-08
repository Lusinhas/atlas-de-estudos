import type { Answer, Item, Result } from "~/features/study/questions";

export interface CheckData {
  prompt?: unknown;
  choices?: unknown;
  answer?: unknown;
  explanation?: unknown;
}

export interface Check {
  item: Item;
  answer: string;
  explanation?: string;
}

const letters = ["A", "B", "C", "D", "E"];

export function readCheck(data?: CheckData | null): Check | undefined {
  const prompt = text(data?.prompt);
  const raw = Array.isArray(data?.choices) ? data.choices : [];
  const choices = raw.map(choice);
  const answer = text(data?.answer).toUpperCase();
  const known = choices.some((entry) => entry?.letter === answer);

  if (!prompt || raw.length < 2 || raw.length > 5 || !known) {
    return undefined;
  }

  if (choices.some((entry) => !entry)) {
    return undefined;
  }

  return {
    item: { id: "pergunta-rapida", prompt, choices: choices as Answer[] },
    answer,
    explanation: text(data?.explanation) || undefined,
  };
}

export function gradeCheck(check: Check, letter: string): Result {
  return {
    id: check.item.id,
    correct: letter.toUpperCase() === check.answer,
    answer: check.answer,
    explanation: check.explanation,
  };
}

function choice(value: unknown, index: number): Answer | undefined {
  const fallback = letters[index];

  if (typeof value === "string") {
    return value.trim() ? { letter: fallback, content: value.trim() } : undefined;
  }

  if (!value || typeof value !== "object" || !("content" in value)) {
    return undefined;
  }

  const letter = "letter" in value ? text(value.letter).toUpperCase() : "";

  return { letter: letter || fallback, content: value.content };
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
