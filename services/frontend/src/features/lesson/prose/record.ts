import type { Block } from "~/features/lesson/publication";

export class ProseRecord {
  private readonly taken = new Map<Block[], Set<number>>();

  get empty() {
    return this.taken.size === 0;
  }

  take(content: Block[], indexes: number[]) {
    const taken = this.taken.get(content) ?? new Set<number>();

    for (const index of indexes) {
      taken.add(index);
    }

    this.taken.set(content, taken);
  }

  swap(value: unknown) {
    const taken = Array.isArray(value) ? this.taken.get(value) : undefined;

    if (!taken) {
      return value;
    }

    return (value as Block[]).map((block, index) =>
      taken.has(index) ? stripBlock(block, index) : block,
    );
  }
}

export function blockWords(block: Block) {
  if (typeof block.words === "number") {
    return block.words;
  }

  const items = Array.isArray(block.items) ? block.items : [];
  const texts = [block.text, ...items].filter((text) => typeof text === "string");

  return texts.join(" ").split(/\s+/).filter(Boolean).length;
}

function stripBlock(block: Block, index: number): Block {
  const { text, items, rows, tex, ...kept } = block;

  return { ...kept, prose: index, words: blockWords(block) };
}
