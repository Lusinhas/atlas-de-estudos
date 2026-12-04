import type { ContentBlock, LessonIntroductionDto, LessonKind } from "@atlas/core";

export interface ReadingRange extends LessonIntroductionDto {
  heading?: string;
}

export function topicBounds(
  blocks: ContentBlock[],
  kind?: LessonKind,
  introduction?: LessonIntroductionDto,
): ReadingRange | undefined {
  if (introduction) {
    return introduction;
  }

  if (kind === "unit") {
    return unitBounds(blocks);
  }

  if (kind === "strategy") {
    return strategyBounds(blocks);
  }
}

function unitBounds(blocks: ContentBlock[]) {
  const lead = blocks[0];
  const end = blocks.findIndex(
    (block) =>
      block.type === "table" &&
      block.headers?.[0] === "Termo" &&
      block.headers[1] === "Definição",
  );

  if (lead?.type !== "paragraph" || lead.role !== "lead" || end < 3) {
    return;
  }

  const sections = blocks.slice(1, end);

  if (sections[0]?.type === "heading" && sections.every(isSectionBlock)) {
    return { start: 0, end };
  }
}

function strategyBounds(blocks: ContentBlock[]) {
  const headings = blocks.flatMap((block, index) =>
    block.type === "heading" && block.level === 3 ? [index] : [],
  );
  const reasoning = headings.at(-2);
  const example = headings.at(-1);

  if (headings[0] !== 0 || !reasoning || !example) {
    return;
  }

  const rules = blocks.slice(0, reasoning);
  const hasCheck = blocks
    .slice(example + 1)
    .some((block) => block.type === "paragraph" && block.role === "question");

  if (hasCheck && rules.every(isSectionBlock)) {
    return { start: 0, end: reasoning, heading: "Como aplicar" };
  }
}

function isSectionBlock(block: ContentBlock) {
  return (
    (block.type === "heading" && block.level === 3) ||
    (block.type === "paragraph" && block.role === "body")
  );
}
