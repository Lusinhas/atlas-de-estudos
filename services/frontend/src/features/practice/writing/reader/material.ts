import type { Label } from "~/features/practice/catalog/bank";
import type { Block } from "~/features/practice/ui/layout";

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
  content?: Block[];
  comments?: { foco?: string; texto?: string; focus?: string; text?: string }[];
  sourceUrl?: string;
  criteriaUrl?: string;
}

export interface Reference {
  id: string;
  name: string;
  author: string;
  idea: string;
  uses: { eixo?: string; tema?: string; trecho?: string }[];
  limits: string;
  sourceUrl?: string;
}

export type Counts = { prompts: number; models: number; repertoires: number };
