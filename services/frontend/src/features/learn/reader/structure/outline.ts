import type { ContentBlock, LessonIntroductionDto, LessonKind } from "@atlas/core";

import { type ReadingRange, topicBounds } from "../topics/bounds";
import { type Chapter, Headings } from "./chapter";
import type { Part } from "./index";
import { bibliographyAt, sourceMarker } from "./sources";

export function outline(
  blocks: ContentBlock[],
  introduction?: LessonIntroductionDto,
  kind?: LessonKind,
) {
  const range = topicBounds(blocks, kind, introduction);
  const parts: Part[] = [];
  const headings = new Headings(blocks);
  const breaks = new Set(range?.breaks);
  const citations = new Set(
    blocks.flatMap((block) => (block.type === "source" ? [block.text?.trim()] : [])),
  );
  let chapter: Chapter | undefined;

  if (range?.heading) {
    parts.push(headings.introduce(range.heading));
  }

  for (let offset = 0; offset < blocks.length; offset++) {
    const block = blocks[offset];

    if (!block) {
      continue;
    }

    const untitled = breaks.has(offset);

    if (untitled || offset === range?.start || offset === range?.end) {
      chapter = undefined;
    }

    if (
      block.type === "paragraph" &&
      block.role === "note" &&
      citations.has(block.text.trim())
    ) {
      continue;
    }

    const references = bibliographyAt(blocks, offset, chapter?.title);

    if (references) {
      parts.push(references);
      offset += references.sources.length - 1;
      chapter = undefined;
      continue;
    }

    if (block.type === "heading" || !chapter) {
      const heading = block.type === "heading" ? block : undefined;
      const reading = readingRole(offset, range, Boolean(heading) || untitled);
      chapter = headings.open(offset, heading, reading);

      if (heading && sourceMarker(blocks, offset)) {
        chapter.sourceMarker = true;
        chapter.title = undefined;
      }

      parts.push(chapter);
    }

    if (block.type !== "heading") {
      chapter.blocks.push(block);
    }
  }

  return parts;
}

function readingRole(offset: number, range: ReadingRange | undefined, topic: boolean) {
  if (!range || offset < range.start || offset >= range.end) {
    return undefined;
  }

  if (offset === range.start && !range.heading) {
    return "opening";
  }

  return topic ? "topic" : undefined;
}
