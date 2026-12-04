import { isRow } from "../../runtime";

const sideBySide = "media/47a7bb0a4788f6a7680ec7ff.webp";

export function labelFigure(blocks: unknown[]) {
  const index = blocks.findIndex(
    (block) =>
      isRow(block) &&
      block.type === "figure" &&
      !block.label &&
      isRow(block.asset) &&
      block.asset.key === sideBySide,
  );
  const figure = blocks[index];

  if (
    !isRow(figure) ||
    !isLabel(blocks[index - 2], "Texto 1") ||
    !isLabel(blocks[index - 1], "Texto 2")
  ) {
    return blocks;
  }

  return [
    ...blocks.slice(0, index - 2),
    { ...figure, label: "Texto 1 (à esquerda) e Texto 2 (à direita)" },
    ...blocks.slice(index + 1),
  ];
}

function isLabel(block: unknown, text: string) {
  return (
    isRow(block) &&
    block.type === "paragraph" &&
    block.role === "body" &&
    block.text === text
  );
}
