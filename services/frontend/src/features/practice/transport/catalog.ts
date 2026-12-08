export interface Institution {
  slug: string;
  shortName: string;
}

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
  questionCount?: number;
  examCount?: number;
  years?: number[];
  count?: number;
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
  totals?: { questions?: number };
}
