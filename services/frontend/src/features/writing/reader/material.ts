import type { Label } from "~/features/practice/transport";
import type { Block } from "~/ui/practice/layout";

export interface Essay {
  id: string;
  slug?: string;
  title: string;
  year: number;
  institution: Label;
  theme: string;
  context?: Block[];
  sourceUrl?: string;
}

export interface Model {
  id: string;
  slug: string;
  urlSlug?: string;
  title: string;
  theme: string;
  board: string;
  year: number;
  genre: string;
  author: string;
  score?: number | null;
  maxScore?: number | null;
  content?: Block[];
  comments?: { foco?: string; texto?: string; focus?: string; text?: string }[];
  sourceUrl?: string;
  criteriaUrl?: string;
}

export interface Reference {
  id: string;
  slug?: string;
  name: string;
  author: string;
  idea: string;
  uses: { eixo?: string; tema?: string; trecho?: string }[];
  limits: string;
  sourceUrl?: string;
}

export type Counts = { prompts: number; models: number; repertoires: number };
