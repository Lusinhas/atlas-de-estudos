import type { ContentBlock } from "@atlas/core";

import { withNotes } from "../notes/group";
import { withExcerpts } from "../quotes/group";
import { isFigureLabel, type Passage, passageAt } from "./recognition";

export function readingBlocks(blocks: ContentBlock[], support: boolean) {
  return support ? groupAssessment(blocks, withNotes) : withExcerpts(blocks);
}

export function groupAssessment<T>(
  blocks: ContentBlock[],
  group: (ordinary: ContentBlock[], offset: number) => T[],
) {
  const result: Array<T | Passage> = [];
  let ordinary: ContentBlock[] = [];
  let offset = 0;

  for (const block of assessmentBlocks(blocks)) {
    if ("start" in block) {
      result.push(...group(ordinary, offset), block);
      ordinary = [];
      offset = block.start + block.blocks.length;
    } else {
      ordinary.push(block);
    }
  }

  return result.concat(group(ordinary, offset));
}

export function* assessmentBlocks(
  blocks: ContentBlock[],
): Generator<ContentBlock | Passage> {
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];

    if (!block) {
      continue;
    }

    const next = blocks[index + 1];
    const passage = passageAt(blocks, index);

    if (passage) {
      yield passage;
      index += passage.blocks.length - 1;
    } else if (
      block.type === "figure" &&
      next?.type === "paragraph" &&
      blocks[index + 2]?.type === "source" &&
      isFigureLabel(next)
    ) {
      yield { type: "heading", level: 3, text: next.text } as const;
      yield block;
      index += 1;
    } else {
      yield block;
    }
  }
}
