import { isRow } from "../../runtime";

const supportTitles = new Set([
  "Coletânea comum a ambas as propostas",
  "Instruções de Física",
  "Material de apoio das questões 83 a 85",
  "Relato sobre Edward Jenner · trecho do texto de apoio original",
  "Trecho do texto de apoio original",
]);

export function positionTitle(blocks: unknown[]) {
  const index = blocks.findIndex(
    (block) =>
      isRow(block) &&
      block.type === "heading" &&
      block.level === 4 &&
      !block.id &&
      typeof block.text === "string" &&
      supportTitles.has(block.text),
  );

  if (index <= 0) {
    return blocks;
  }

  const next = blocks[index + 1];

  if (next && !isProposal(next)) {
    return blocks;
  }

  return [blocks[index], ...blocks.slice(0, index), ...blocks.slice(index + 1)];
}

function isProposal(block: unknown) {
  return (
    isRow(block) &&
    block.type === "heading" &&
    typeof block.text === "string" &&
    /^\[b\]PROPOSTA [12]\[\/b\]$/u.test(block.text)
  );
}

export function writingInstructions(blocks: unknown[]) {
  return blocks.map((block) => {
    if (
      isRow(block) &&
      block.type === "source" &&
      Object.keys(block).length === 2 &&
      typeof block.text === "string" &&
      /^Escreva, no mínimo, \d+ linhas, com letra legível\b/u.test(block.text)
    ) {
      return { type: "paragraph", role: "question", text: block.text };
    }

    return block;
  });
}
