import type { ContentBlock } from "@atlas/core";

import { type Assets, Inline, Material } from "@/ui/material";
import { Icon } from "@/ui/symbols";

import { Comparison, legacyNotation } from "../comparison";
import { ReviewQuestions } from "../review/questions";
import { readingProse } from "../topics/paragraphs";
import { LessonNote } from "./note";
import { illustrationBreaks, textRuns } from "./runs";

interface MaterialProps {
  blocks: ContentBlock[];
  assets: Assets;
  heading?: { id: string; text: string };
}

export function LessonMaterial({
  blocks,
  assets,
  heading,
  introduction = false,
}: MaterialProps & { introduction?: boolean }) {
  const items = illustrationBreaks(readingProse(blocks));
  const first = items[0];

  const check = items[1];

  if (
    heading?.text.trim().toLocaleLowerCase("pt-BR") === "revisão" &&
    items.length === 2 &&
    first?.type === "list" &&
    check?.type === "callout" &&
    check.title?.trim().toLocaleLowerCase("pt-BR") === "conferência"
  ) {
    return <ReviewQuestions list={first} check={check} />;
  }

  if (introduction && first?.type === "paragraph" && first.role === "lead") {
    return (
      <>
        <p className="lessonIntro">
          <Icon name="book" size={20} />
          <span>
            <Inline text={first.text} />
          </span>
        </p>
        <Body blocks={items.slice(1)} assets={assets} heading={heading} />
      </>
    );
  }

  return <Body blocks={items} assets={assets} heading={heading} />;
}

function Body({ blocks, assets, heading }: MaterialProps) {
  return textRuns(blocks).map((run) => {
    const first = run.blocks[0];

    if (first?.type === "table" && first.caption) {
      const intro = run.blocks[1];

      return (
        <Comparison
          key={run.start}
          table={first}
          heading={heading}
          intro={intro?.type === "paragraph" ? intro : undefined}
        />
      );
    }

    return first?.type === "callout" ? (
      <LessonNote key={run.start} block={first} />
    ) : (
      <Material key={run.start} assets={assets} blocks={legacyNotation(run.blocks)} />
    );
  });
}
