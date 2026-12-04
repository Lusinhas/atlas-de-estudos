import type { ContentBlock, FormulaGuideDto } from "@atlas/core";
import { matchesTerms } from "../notation/terms";

type Guide = FormulaGuideDto;

export function ruleAnchor(block: ContentBlock, guide: Guide) {
  return block.type === "formula" && guide.equations.includes(block.tex);
}

export function ruleContent(block: ContentBlock, guide: Guide) {
  if (block.type === "paragraph") {
    return block.text === guide.idea || guide.notes.includes(block.text);
  }

  return block.type === "table"
    ? matchesTerms(block, guide.symbols, "Símbolo")
    : ruleAnchor(block, guide);
}

export function exampleAnchor(block: ContentBlock, guide: Guide) {
  if (
    block.type === "figure" &&
    guide.example?.figure?.assetKey === block.asset.key &&
    block.asset.key
  ) {
    return true;
  }

  const steps = guide.example?.steps;

  return (
    block.type === "list" &&
    !!steps?.length &&
    block.items.length === steps.length &&
    block.items.every((item, i) => item === steps[i])
  );
}

export function guideBlock(block: ContentBlock, guide: Guide, text: Set<string>) {
  if (block.type === "paragraph" || block.type === "callout") {
    return text.has(block.text);
  }

  if (block.type === "figure") {
    const figure = guide.example?.figure;

    return (
      !!figure?.assetKey &&
      (block.asset.key === figure.assetKey ||
        (block.asset.alt === figure.alt && block.asset.caption === figure.caption))
    );
  }

  return ruleContent(block, guide) || exampleAnchor(block, guide);
}

export function copiedText(guide: Guide) {
  const example = guide.example;
  const texts = [
    guide.idea,
    ...guide.notes,
    example?.prompt,
    example?.method,
    example?.answer,
    example?.figure?.edition,
    ...(example?.notes ?? []),
  ];

  return new Set(texts.filter((text): text is string => !!text));
}
