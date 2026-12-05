import type { Label } from "~/features/practice/catalog/bank";
import type { Exam } from "~/features/practice/catalog/exams";
import type { Block } from "~/features/practice/ui/layout";

export interface Choice {
  letter: string;
  content: Block[];
  asset?: { url?: string; alt?: string };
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
  nextQuestionId?: string;
  previousQuestionId?: string;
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
