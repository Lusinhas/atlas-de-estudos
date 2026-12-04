import { memo } from "react";

import type { Assets } from "@/ui/material";
import type { ReadingPart } from "../../study/types";
import { readingCards } from "../cards";
import { ReadingCard } from "../cards/paper";
import { Bibliography } from "../references";

export const LessonBody = memo(function LessonBody({
  parts,
  assets,
}: {
  parts: ReadingPart[];
  assets: Assets;
}) {
  return (
    <article className="lessonBody" aria-labelledby="lesson-title">
      {readingCards(parts).map((surface) =>
        surface.kind === "references" ? (
          <Bibliography key={surface.id} group={surface} />
        ) : surface.kind === "study" ? (
          <div id={surface.id} key={surface.id}>
            {surface.aliases?.map((id) => (
              <span key={id} id={id} aria-hidden="true" />
            ))}
            {surface.alias ? (
              <div id={surface.alias}>{surface.content}</div>
            ) : (
              surface.content
            )}
          </div>
        ) : (
          <ReadingCard key={surface.id} card={surface} assets={assets} />
        ),
      )}
    </article>
  );
});
