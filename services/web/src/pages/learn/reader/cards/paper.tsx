import type { Assets } from "@/ui/material";
import { ChapterText } from "../content/chapter";
import { Term } from "../content/term";
import { PreviousStudy } from "../review";
import { TopicList, topicRuns } from "../topics";
import type { Card } from "./types";

export function ReadingCard({ card, assets }: { card: Card; assets: Assets }) {
  return (
    <div
      className={`lessonCard ${card.role}`}
      data-activity={card.chapters[0]?.activity?.kind}
      data-practice={card.chapters[0]?.companionOf ? true : undefined}
    >
      {topicRuns(card.chapters).map((part, index, sequence) => {
        if (part.kind === "topics") {
          return <TopicList key={part.id} chapters={part.chapters} assets={assets} />;
        }

        if (
          card.role === "review" &&
          part.blocks.length > 0 &&
          part.blocks.every((block) => block.type === "list")
        ) {
          return <PreviousStudy key={part.id} chapter={part} />;
        }

        const before = sequence[index - 1];
        const peer =
          card.role === "theory" &&
          before?.kind === "chapter" &&
          Boolean(before.title && part.title) &&
          before.level === part.level;

        return card.role === "opening" && index > 0 ? (
          <Term key={part.id} chapter={part} assets={assets} />
        ) : (
          <ChapterText
            key={part.id}
            chapter={part}
            assets={assets}
            peer={peer}
            appearance={index === 0 ? card.role : part.style}
          />
        );
      })}
    </div>
  );
}
