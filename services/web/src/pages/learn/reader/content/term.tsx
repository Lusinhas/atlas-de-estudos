import type { Assets } from "@/ui/material";
import { Definition } from "@/ui/material/definition";
import { LessonMaterial } from "../annotations";
import type { Chapter } from "../structure";
import { ChapterText } from "./chapter";

export function Term({ chapter, assets }: { chapter: Chapter; assets: Assets }) {
  const [first, ...rest] = chapter.blocks;

  if (!chapter.title || first?.type !== "paragraph" || first.role !== "body") {
    return <ChapterText chapter={chapter} assets={assets} appearance="concept" />;
  }

  return (
    <div className="lessonTerm" id={chapter.anchor}>
      {chapter.aliases?.map((id) => (
        <span key={id} id={id} aria-hidden="true" />
      ))}
      <Definition id={chapter.id} term={chapter.title} definition={first.text} />
      {rest.length > 0 && <LessonMaterial blocks={rest} assets={assets} />}
    </div>
  );
}
