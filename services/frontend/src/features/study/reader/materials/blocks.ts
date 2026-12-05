import type { Block, Study } from "~/features/study/reader/publication";

export function readingBlocks(blocks: Block[], guide: Study["formulaGuide"]) {
  if (!guide?.equations.length) {
    return blocks;
  }

  const start = blocks.findIndex(
    (block, i) =>
      block.type === "paragraph" &&
      block.text === guide.idea &&
      guide.equations.every((equation, j) => {
        const next = blocks[i + j + 1];
        return next?.type === "formula" && next.tex === equation;
      }),
  );

  if (start < 0) {
    return blocks;
  }

  const end = start + 1 + guide.equations.length;
  const table = blocks[end];
  const repeatsSymbols =
    table?.type === "table" &&
    JSON.stringify(table.rows) === JSON.stringify(guide.symbols);

  return [...blocks.slice(0, start), ...blocks.slice(end + Number(repeatsSymbols))];
}
