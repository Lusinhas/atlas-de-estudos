import type { ContentBlock, QuestionSolution } from "@atlas/core";

export interface Option extends Record<string, unknown> {
  letter: string;
  position: number;
  content: ContentBlock[];
  asset: string | null;
}

export interface Snapshot {
  statement?: ContentBlock[];
  context: ContentBlock[] | null;
  choices?: Option[];
  answer?: string | null;
  title?: string;
  theme?: string;
}

export interface Evidence {
  status: "verified";
  documentSha256: string;
  pages: number[];
  sourceUrl: string;
  method: string;
  medium?: "institutional-html";
  record?: {
    title: string;
    text: string;
    locator: string;
    sha256: string;
    formatSourceUrl: string;
  };
}

export interface Reading {
  sourceWording?: string;
  key: string;
  kind: "question" | "essay";
  number: number;
  parent: string;
  url: string | null;
  evidence: Evidence;
  before: Snapshot;
  original?: Snapshot;
  previous?: {
    body?: Snapshot;
    bodies?: Snapshot[];
    solution?: QuestionSolution;
  };
  formatted?: QuestionSolution;
  solution?: {
    before: QuestionSolution | null;
    original: QuestionSolution;
    archiveExternal?: true;
  };
}

export function priorBodies(previous: Reading["previous"]): Snapshot[] {
  return [...(previous?.body ? [previous.body] : []), ...(previous?.bodies ?? [])];
}
