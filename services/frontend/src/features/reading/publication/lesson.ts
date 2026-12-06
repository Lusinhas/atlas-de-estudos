import type { Course, Topic } from "~/features/study/course";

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
