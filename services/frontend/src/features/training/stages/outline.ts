import type { Lesson } from "~/features/reading/publication";
import type { Topic } from "~/features/study/course";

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
  essay?: Topic & { year?: number };
}
