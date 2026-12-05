export interface Reference {
  id: string;
  revision: string;
  number: number;
  board: string;
  year: number;
  subject?: string | null;
  subjectSlug?: string | null;
}

export interface Paper {
  items: Reference[];
  started: number;
  deadline: number;
  entered: number;
  requested: number;
  index: number;
  choices: Record<string, string>;
  elapsed: Record<string, number>;
  sealed?: number;
}

export interface Question {
  id: string;
  revision: string;
  context?: unknown;
  statement: unknown;
  assets: unknown[];
  choices: { letter: string; content: unknown; assetId?: string | null }[];
}

export interface Mark {
  id: string;
  answer: string | null;
  choice: string | null;
  status: "correct" | "incorrect" | "omitted" | "changed";
}

export interface Score {
  correct: number;
  incorrect: number;
  omitted: number;
  changed: number;
  items: Mark[];
}

export interface Attempt {
  paper: Paper;
  score?: Score;
}

export interface Catalog {
  institutions: { slug: string; shortName: string; questionCount: number }[];
  subjects: { slug: string; name: string; questionCount: number }[];
}

export interface Options {
  board: string;
  subject: string;
  minutes: number;
  count: number;
}
