export interface Answer {
  letter: string;
  content: unknown;
  asset?: { url?: string; alt?: string };
}

export interface Item {
  id: string;
  prompt?: string;
  context?: unknown;
  statement?: unknown;
  choices: (string | Answer)[];
}

export interface Quiz {
  version: string;
  items: Item[];
}

export interface Result {
  id: string;
  correct: boolean;
  answer?: string;
  explanation?: string | { steps: unknown[] };
}

export interface Score {
  correct: number;
  total: number;
  passed: boolean;
  items: Result[];
}

export type Grade = "true" | "false";

export interface Marking {
  keys?: (string | undefined)[];
  chosen?: string;
  correct?: boolean;
}

export function options(item: Item): Answer[] {
  return item.choices.map((value, index) =>
    typeof value === "string"
      ? { letter: String.fromCharCode(65 + index), content: value }
      : value,
  );
}

export function gradeOf(letter: string, marking: Marking): Grade | undefined {
  const upper = letter.toUpperCase();

  if (marking.keys?.some((key) => key?.toUpperCase() === upper)) {
    return "true";
  }

  if (marking.correct === undefined || letter !== marking.chosen) {
    return undefined;
  }

  return marking.correct ? "true" : "false";
}

export function markingOf(answer?: string, result?: Result): Marking {
  if (!result) {
    return {};
  }

  return { keys: [result.answer], chosen: answer, correct: result.correct };
}

export function padded(value: string | number) {
  return String(value).padStart(2, "0");
}
