import type { Chapter } from "../../reader/structure";
import { paragraphs, WrittenText } from "../text";
import type { Study } from "../types";

type Concept = NonNullable<Study["concept"]>;

export interface TopicReading {
  title: string;
  text: string[];
}

export function topicReadings(
  concept: Concept,
  chapters: Chapter[],
  course?: string,
): TopicReading[] {
  const written = new WrittenText(chapters, course);

  return (concept.sections ?? []).flatMap(({ title, text }) => {
    const remaining = paragraphs(text).filter((line) => !written.has(line));

    return remaining.length ? [{ title, text: remaining }] : [];
  });
}
