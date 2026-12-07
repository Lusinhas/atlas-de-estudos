import type { Block } from "~/features/reading/publication";
import { ChapterSorter } from "./sorter";

export interface Chapter {
  id: string;
  title: string;
  blocks: Block[];
  level?: number;
  group?: number;
  origin?: { anchor: string; example: boolean };
}

export function partition(blocks: Block[], figureCaption?: string) {
  const sorter = new ChapterSorter();

  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index];
    const following = blocks[index + 1];

    if (!omitted(block, following, figureCaption)) {
      index += sorter.add(block, index, following);
    }
  }

  const { theory, examples, exercises } = sorter.lanes;

  return {
    theory: theory.filter(
      (c, i) => c.blocks.length || (c.level === 3 && theory[i + 1]?.level === 4),
    ),
    examples: examples.filter((c) => c.blocks.length),
    exercises: exercises.filter((c) =>
      c.blocks.some((b) => b.role === "question" || b.activity),
    ),
  };
}

function omitted(block: Block, following: Block | undefined, caption?: string) {
  const citation =
    block.role === "note" &&
    following?.type === "source" &&
    following.text === block.text;
  const figure =
    !!caption &&
    block.type === "paragraph" &&
    block.text === caption &&
    !block.activity;

  return block.type === "source" || citation || figure;
}
