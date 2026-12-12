import type { Stage } from "~/features/training/stages";
import type { Lesson } from "./lesson";

type Pair = [string, string];
type UnitLesson =
  | string
  | {
      title?: string;
      slug?: string;
      urlSlug?: string;
      id?: string;
    };

export interface Example {
  title?: string;
  board?: string;
  year?: number;
  number?: number;
  support?: string;
  situation?: string;
  prompt: string;
  method?: string;
  answer: string;
  steps: string[];
  notes?: string[];
  questionId?: string;
  sourceUrl?: string;
}

export interface Study {
  check?: {
    prompt?: unknown;
    choices?: unknown;
    answer?: unknown;
    explanation?: unknown;
  } | null;
  coursePosition?: number;
  courseTotal?: number;
  examples?: Example[];
  bankExamples?: Example[];
  unit?: {
    title: string;
    opening: string[];
    terms: Pair[];
    lessons?: (UnitLesson | null)[];
  };
  fractionModel?: {
    selected: number;
    total: number;
    equivalent?: { selected: number; total: number; caption?: string };
    caption?: string;
  };
  guided?: {
    title: string;
    invite: string;
    refs?: { label: string; url?: string }[];
    definition: string;
    steps: { label: string; rows: Pair[]; explanation: string }[];
  };
  formulaGuide?: {
    idea: string;
    equations: string[];
    symbols: Pair[];
    notes?: string[];
    example?: Example;
  };
  formulaRelation?: {
    tex: string;
    spoken: string;
    terms: Pair[];
    interpretation: string;
  };
  concept?: {
    title: string;
    outline?: string;
    definition: string;
    sections: { title: string; text: string }[];
  };
  application?: {
    questionId: string;
    title: string;
    board?: string;
    year?: number;
    phase?: string;
    number?: number;
  };
}

export interface Reading {
  lesson: Lesson;
  stage?: Stage;
  study: Study;
  previous?: Lesson;
  next?: Lesson;
  assessment?: boolean;
}
