import type { Topic } from "~/features/study/course";
import type { Lesson } from "~/features/study/reader/publication";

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
