import type { Block } from "~/features/study/reader/publication";

interface Passage {
  title?: string;
  blocks: Block[];
  citation?: string;
}

export function passages(blocks: Block[]) {
  const result: Passage[] = [];
  let current: Passage = { blocks: [] };

  function finish() {
    if (current.title || current.blocks.length || current.citation) {
      result.push(current);
    }

    current = { blocks: [] };
  }

  for (const block of blocks) {
    if (block.type === "heading") {
      finish();
      current.title = block.text;
    } else if (block.type === "source") {
      current.citation = block.text;
      finish();
    } else {
      current.blocks.push(block);
    }
  }

  finish();

  return result;
}

export function emphasis(text: string) {
  return text.replace(/\[\/?i\]/gi, "*").replace(/\[\/?b\]/gi, "**");
}
