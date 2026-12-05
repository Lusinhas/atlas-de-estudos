import type { ContentBlock } from "@atlas/core";

import type { Chapter } from "./chapter";

interface Passage {
  offset: number;
  solution: boolean;
  blocks: ContentBlock[];
}

export function passages({ blocks, style, solutionFrom }: Chapter) {
  if (solutionFrom !== undefined && solutionFrom > 0 && solutionFrom < blocks.length) {
    return [
      { offset: 0, solution: false, blocks: blocks.slice(0, solutionFrom) },
      { offset: solutionFrom, solution: true, blocks: blocks.slice(solutionFrom) },
    ];
  }

  const parts: Passage[] = [];
  let start = 0;

  for (const [offset, block] of blocks.entries()) {
    if (style === "example" || !answer(block, style)) {
      continue;
    }

    const before = blocks[offset - 1];
    const from = before?.type === "list" && before.ordered ? offset - 1 : offset;
    const prompt = blocks[from - 1];

    if (style !== "exercise" && !isPrompt(prompt)) {
      continue;
    }

    if (from > start) {
      parts.push({ offset: start, solution: false, blocks: blocks.slice(start, from) });
    }

    parts.push({
      offset: from,
      solution: true,
      blocks: blocks.slice(from, offset + 1),
    });
    start = offset + 1;
  }

  if (start < blocks.length) {
    parts.push({ offset: start, solution: false, blocks: blocks.slice(start) });
  }

  return parts;
}

function answer(block: ContentBlock, style: Chapter["style"]) {
  if (block.type !== "callout" || block.tone !== "success") {
    return false;
  }

  return (
    /^(resposta|gabarito)$/i.test(block.title ?? "") ||
    (style === "exercise" && !block.title)
  );
}

function isPrompt(block?: ContentBlock) {
  return (
    block?.type === "paragraph" && (block.role === "question" || block.role === "lead")
  );
}
