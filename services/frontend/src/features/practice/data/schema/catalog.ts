export interface Label {
  slug?: string;
  name?: string;
  shortName?: string;
  year?: number;
  area?: string;
  difficulty?: string;
  kind?: string;
  value?: string;
  parentId?: string;
}

export interface Exam {
  id: string;
  year: number;
  phase: string;
  booklet: string;
  title: string;
  questionCount?: number;
  institution: Label;
  sourceUrl?: string;
  answerUrl?: string;
  metadata?: { totalOriginal?: number };
}

export interface Listing<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  facets?: Record<string, Label[]>;
}

export interface Catalog {
  institutions: Label[];
  subjects: Label[];
}

export interface Block {
  type?: string;
  role?: string;
  attribution?: string;
  text?: string;
  items?: { label: string; blocks: Block[] }[];
  asset?: { key?: string; alt?: string };
}
