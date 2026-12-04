import type { Chapter } from "../structure";

interface TopicRun {
  kind: "topics";
  id: string;
  chapters: Chapter[];
}

export function topicRuns(chapters: Chapter[]) {
  const runs: (Chapter | TopicRun)[] = [];

  for (const chapter of chapters) {
    if (chapter.reading !== "topic" || chapter.style !== "theory") {
      runs.push(chapter);
      continue;
    }

    const last = runs.at(-1);

    if (last?.kind === "topics") {
      last.chapters.push(chapter);
    } else {
      runs.push({ kind: "topics", id: chapter.id, chapters: [chapter] });
    }
  }

  return runs;
}
