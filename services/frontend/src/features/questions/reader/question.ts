import type { Exam } from "~/features/exams";
import type { Label } from "~/features/practice/transport";
import type { Block } from "~/ui/practice";

export interface Choice {
  letter: string;
  content: Block[];
  asset?: { url?: string; alt?: string };
}

export interface Neighbor {
  id: string;
  page: number;
}

export interface Sequence {
  kind: "lista" | "caderno";
  scope: string;
  position?: number;
  total?: number;
  previous?: Neighbor;
  next?: Neighbor;
}

export interface Question {
  id: string;
  code?: string;
  number: number;
  title?: string;
  exam: Exam;
  subject?: Label;
  topic?: Label;
  statementPreview?: string;
  kind: string;
  difficulty: string;
  statement?: Block[];
  context?: Block[];
  choices?: Choice[];
  answer?: string;
  nextQuestionId?: string | null;
  sequence?: Sequence;
  hasSolution?: boolean;
  solution?: {
    title?: string;
    steps?: Block[];
    parts?: { label?: string; blocks?: Block[]; steps?: Block[] }[];
    why?: string;
    sourceUrl?: string;
    sourceProvider?: string;
    sourcePage?: number;
  };
  sourceUrl?: string;
  hints?: string[];
  metadata?: {
    annulled?: boolean | number;
    keyDisputed?: boolean | number;
    transcription?: {
      officialAnswer?: string;
      correctAssertionCodes?: string[];
      keyDisputed?: boolean | number;
    };
    solutionReading?: { url?: string; provider?: string; page?: number };
  };
}
