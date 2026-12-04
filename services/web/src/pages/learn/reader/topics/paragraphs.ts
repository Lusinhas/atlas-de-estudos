import type { ContentBlock } from "@atlas/core";
import { paragraphs } from "../../study/text/paragraphs";

export function readingProse(blocks: ContentBlock[]) {
  return blocks.flatMap((block): ContentBlock[] => {
    if (
      block.type !== "paragraph" ||
      !["body", "lead"].includes(block.role) ||
      !/\n\s*\n/u.test(block.text)
    ) {
      return [block];
    }

    return paragraphs(block.text).map((text) => ({ ...block, text }));
  });
}
