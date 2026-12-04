import type { ContentBlock } from "@atlas/core";

export function referenceMarkers(blocks: ContentBlock[]) {
  return blocks.map((block, i) => {
    const note = blocks[i + 1];
    const source = blocks[i + 2];

    if (
      block.type === "heading" &&
      block.level === 3 &&
      !block.activity &&
      /^[1-9]\d*$/u.test(block.text.trim()) &&
      note?.type === "paragraph" &&
      note.role === "note" &&
      source?.type === "source" &&
      source.url &&
      source.text?.trim() === note.text.trim() &&
      note.text.trim()
    ) {
      return { ...block, text: "" };
    }

    return block;
  });
}
