import type { Chapter } from "../../reader/structure";
import { paragraphs, WrittenText } from "../text";
import type { Study } from "../types";

export function mergeTopics(
  chapters: Chapter[],
  study?: Study | null,
  content = chapters,
  course?: string,
) {
  const sections = study?.concept?.sections ?? [];

  if (!sections.length) {
    return chapters;
  }

  const written = new WrittenText(content, course);
  const byTitle = new Map<string, string[]>();

  for (const section of sections) {
    const missing = paragraphs(section.text).filter((line) => !written.has(line));

    if (!missing.length) {
      continue;
    }

    const matching = byTitle.get(section.title) ?? [];
    byTitle.set(section.title, [...matching, ...missing]);

    for (const text of missing) {
      written.add(text);
    }
  }

  return chapters.map((chapter) => {
    const text = chapter.title && byTitle.get(chapter.title);

    if (!chapter.title || !text) {
      return chapter;
    }

    byTitle.delete(chapter.title);
    const added = text.map((entry) => ({
      type: "paragraph" as const,
      role: "body" as const,
      text: entry,
    }));

    return { ...chapter, blocks: [...chapter.blocks, ...added] };
  });
}
