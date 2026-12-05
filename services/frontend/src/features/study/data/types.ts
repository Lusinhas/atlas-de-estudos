export interface Topic {
  id: string;
  slug: string;
  title: string;
}
export interface Course extends Topic {
  area: string;
  description?: string;
  count?: number;
  stageCount?: number;
  itemCount?: number;
}
export interface Lesson extends Topic {
  kind?: string;
  course?: Course;
  courseSlug?: string;
  urlSlug: string;
  subtitle?: string;
  excerpt?: string;
  readingMinutes: number;
  module?: Topic;
  content?: Block[];
}
export interface Block {
  type: string;
  text?: string;
  title?: string;
  level?: number;
  id?: string;
  activity?: { kind: string; id: string; title?: string; appendTo?: string };
  url?: string;
  [key: string]: unknown;
}
export interface Stage extends Topic {
  trackSlug?: string;
  position: number;
  lessons?: Lesson[];
  items?: Activity[];
}
export interface Activity {
  id: string;
  kind: string;
  note?: string;
  lesson?: Lesson;
  question?: {
    id: string;
    number: number;
    exam: { year: number; institution: { shortName: string } };
  };
  essay?: Topic;
}
export interface Collection {
  items: Lesson[];
  total: number;
  page: number;
  pageSize: number;
  facets: {
    courses: Course[];
    kinds: { kind: string }[];
    areas: { area: string }[];
  };
}
