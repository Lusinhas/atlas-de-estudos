import type { ContentBlock } from "@atlas/core";

type TextBlock = Extract<ContentBlock, { type: "paragraph" | "quote" }>;
const marker = /^\s*\[b\](\d{1,2})[.)]\[\/b\](?:\s+|$)/iu;
const ending = /\s+(\([^()]+\)\.?)\s*$/u;
const source = /\b(?:\d{4}|agência|adaptad[oa]|glossário|disponível)\b|https?:\/\//iu;

export function collectionBlocks(blocks: ContentBlock[]) {
  const markers = blocks.flatMap((block, index) => {
    const number = printedNumber(block)?.[1];

    return number ? [{ number: Number(number), index }] : [];
  });
  const numbered =
    markers.length > 1 &&
    markers.every(({ number }, i) => number === i + 1) &&
    markers.filter(({ index }, i) =>
      blocks.slice(index, markers[i + 1]?.index).some(evidence),
    ).length >= 2;

  return blocks.flatMap((block, i): ContentBlock[] => {
    const previous = blocks[i - 1];
    const next = blocks[i + 1];

    if (
      block.type === "heading" &&
      /^coletânea de textos$/iu.test(block.text) &&
      next?.type === "paragraph" &&
      /^é um conjunto de textos\b/iu.test(next.text)
    ) {
      return [{ ...block, level: 4, text: "Coletânea de textos" }];
    }

    if (numbered && (block.type === "paragraph" || block.type === "quote")) {
      const part = printedNumber(block);

      if (part) {
        const heading = `Texto ${part[1]}`;
        const supplied =
          previous?.type === "heading" &&
          previous.text.trim().toLowerCase() === heading.toLowerCase();
        const body = block.text.slice(part[0].length);

        return [
          ...(supplied ? [] : [{ type: "heading", level: 3, text: heading } as const]),
          ...(body ? separateCredit({ ...block, text: body }) : []),
        ];
      }
    }

    if (block.type === "paragraph" && isGlossary(block.text)) {
      return [
        ...(previous?.type === "heading" && previous.text === "Glossário"
          ? []
          : [{ type: "heading", level: 3, text: "Glossário" } as const]),
        ...separateCredit(block),
      ];
    }

    if (
      block.type === "paragraph" &&
      next?.type === "subitems" &&
      /\b(?:elabore|escreva|redija|produza)\b[\s\S]*:\s*$/iu.test(block.text)
    ) {
      return [{ ...block, role: "question" }];
    }

    return [block];
  });
}

function printedNumber(block: ContentBlock) {
  return block.type === "paragraph" || block.type === "quote"
    ? marker.exec(block.text)
    : null;
}

function isGlossary(text: string) {
  return /^\[b\][^[\]\n]{1,75}\[\/b\]:\s/u.test(text) && /\(Glossário\s/iu.test(text);
}

function separateCredit(block: TextBlock): ContentBlock[] {
  const match = ending.exec(block.text);
  const credit = match?.[1];

  if (!match || !credit || !source.test(credit)) {
    return [block];
  }

  return [
    { ...block, text: block.text.slice(0, match.index).trimEnd() },
    { type: "source", text: credit },
  ];
}

function evidence(block: ContentBlock) {
  if (block.type === "source" || block.type === "figure") {
    return true;
  }

  const credit =
    (block.type === "paragraph" || block.type === "quote") &&
    ending.exec(block.text)?.[1];

  return Boolean(credit && source.test(credit));
}
