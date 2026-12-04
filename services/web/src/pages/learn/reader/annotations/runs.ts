import type { ContentBlock } from "@atlas/core";

interface TextRun {
  start: number;
  blocks: ContentBlock[];
}

export function textRuns(blocks: ContentBlock[]) {
  const runs: TextRun[] = [];
  let prose: TextRun | undefined;

  for (const [start, block] of blocks.entries()) {
    if (block.type === "table" && block.caption) {
      const last = prose?.blocks.at(-1);
      const hasIntro = last?.type === "paragraph" && last.role === "body";

      if (hasIntro && prose) {
        prose.blocks.pop();

        if (!prose.blocks.length) {
          runs.pop();
        }
      }

      runs.push({ start, blocks: hasIntro ? [block, last] : [block] });
      prose = undefined;
      continue;
    }

    if (block.type === "callout") {
      runs.push({ start, blocks: [block] });
      prose = undefined;
      continue;
    }

    if (!prose) {
      prose = { start, blocks: [] };
      runs.push(prose);
    }

    prose.blocks.push(block);
  }

  return runs;
}

export function illustrationBreaks(blocks: ContentBlock[]) {
  return blocks.flatMap((block, index): ContentBlock[] => {
    const before = blocks[index - 1];
    const afterText =
      block.type === "figure" && (before?.type === "figure" || prose(before));
    const beforeText = before?.type === "figure" && prose(block);

    return afterText || beforeText ? [{ type: "divider" }, block] : [block];
  });
}

function prose(block?: ContentBlock) {
  if (
    block?.type === "paragraph" ||
    block?.type === "quote" ||
    block?.type === "callout"
  ) {
    return hasWords(block.text);
  }

  return block?.type === "list" && block.items.some(hasWords);
}

function hasWords(text: string) {
  return /\p{L}/u.test(text.replace(/\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)/gu, ""));
}
