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
export interface Score {
  correct: number;
  total: number;
  passed: boolean;
  items: {
    id: string;
    correct: boolean;
    answer?: string;
    explanation?: string | { steps: unknown[] };
  }[];
}

export function options(item: Item): Answer[] {
  return item.choices.map((value, index) =>
    typeof value === "string"
      ? { letter: String.fromCharCode(65 + index), content: value }
      : value,
  );
}

export function grading(
  letter: string,
  answer?: string,
  result?: Score["items"][number],
) {
  if (!result) {
    return undefined;
  }

  if (result.answer?.toUpperCase() === letter.toUpperCase()) {
    return "true";
  }

  return letter === answer ? String(result.correct) : undefined;
}

export function padded(value: number) {
  return String(value).padStart(2, "0");
}
