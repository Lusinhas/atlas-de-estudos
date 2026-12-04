import type { BlockActivity, ContentBlock } from "@atlas/core";
import type { Chapter } from "../structure";

export type Mark = BlockActivity;

export function annotation(block: ContentBlock, chapter: Chapter, at: number) {
  const explicit = block.activity;

  if (explicit) {
    return explicit;
  }

  if (
    chapter.style !== "theory" ||
    block.type !== "callout" ||
    block.title !== "Exemplo"
  ) {
    return;
  }

  return {
    kind: "example",
    id: chapter.blocks.length === 1 ? chapter.id : `${chapter.id}-exemplo-${at + 1}`,
    title: chapter.title || "Exemplo",
  } satisfies Mark;
}
