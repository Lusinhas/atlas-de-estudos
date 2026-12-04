import type { ContentBlock } from "@atlas/core";

export function legacyNotation(blocks: ContentBlock[]) {
  return blocks.map((block) => {
    if (block.type !== "list" || !block.ordered || !block.items.every(bareFormula)) {
      return block;
    }

    return { ...block, items: block.items.map((tex) => `\\[${tex}\\]`) };
  });
}

function bareFormula(text: string) {
  if (!/[=\\]/u.test(text) || /\\[[(]/u.test(text)) {
    return false;
  }

  const terms = text
    .replace(/\\(?:text|mathrm)\{[^{}]*\}/gu, "")
    .replace(/\\[A-Za-z]+/gu, "");

  return !/\p{L}{3,}/u.test(terms);
}
