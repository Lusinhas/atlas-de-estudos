import type { Assets } from "@/ui/material";
import { ChapterText } from "../content/chapter";
import type { Chapter } from "../structure";

export function TopicList({
  chapters,
  assets,
}: {
  chapters: Chapter[];
  assets: Assets;
}) {
  return (
    <ul className="lessonTopics">
      {chapters.map((chapter) => (
        <li key={chapter.id}>
          <ChapterText chapter={chapter} appearance="theory" assets={assets} />
        </li>
      ))}
    </ul>
  );
}
