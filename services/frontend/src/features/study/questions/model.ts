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
