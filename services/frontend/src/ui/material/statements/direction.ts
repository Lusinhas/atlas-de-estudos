import type { ContentBlock } from "@atlas/core";
import { questionLead } from "@atlas/core/citations";

export function graphicDirections(blocks: ContentBlock[]) {
  let updated: ContentBlock[] | undefined;

  for (const [i, block] of blocks.entries()) {
    if (block.type !== "paragraph" || !["question", "body"].includes(block.role)) {
      continue;
    }

    const text = questionLead(block.text);

    if (
      text !== block.text &&
      (nearFigure(blocks, i, -1) || nearFigure(blocks, i, 1))
    ) {
      updated ??= [...blocks];
      updated[i] = { ...block, text };
    }
  }

  return updated ?? blocks;
}

function nearFigure(blocks: ContentBlock[], index: number, step: number) {
  let next = index + step;

  while (blocks[next]?.type === "source") {
    next += step;
  }

  return blocks[next]?.type === "figure";
}
