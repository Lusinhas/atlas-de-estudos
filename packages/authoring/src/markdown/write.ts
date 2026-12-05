import type { ContentBlock, FormulaBlock, QuoteBlock } from "@atlas/core";
import { documentBlocks, isDocumentArray } from "./document";
import { classify } from "./syntax";

export function blocksToMarkdown(input: unknown) {
  const blocks = documentBlocks(input);

  return blocks.map((block) => simple(block) ?? fenced(block)).join("\n\n");
}

function simple(block: ContentBlock): string | undefined {
  if (block.activity !== undefined) {
    return;
  }

  switch (block.type) {
    case "paragraph":
      return block.role === "body" && plain(block.text) ? block.text : undefined;
    case "heading":
      if (block.id === undefined && singleLine(block.text)) {
        return `${"#".repeat(block.level)} ${block.text}`;
      }

      break;
    case "divider":
      return "---";
    case "list":
      if (block.items.every(singleLine)) {
        return block.items
          .map((item, i) => (block.ordered ? `${i + 1}. ` : "- ") + item)
          .join("\n");
      }

      break;
    case "formula":
      return formula(block);
    case "quote":
      return quote(block);
  }
}

function plain(text: string) {
  return (
    !isDocumentArray(text) &&
    text.trim() !== "[" &&
    !text.includes("\r") &&
    text.split("\n").every((line) => classify(line).kind === "body")
  );
}

function singleLine(text: string) {
  return !/[\r\n]/.test(text);
}

function formula(block: FormulaBlock) {
  if (
    block.label === undefined &&
    block.display &&
    !block.tex.includes("\r") &&
    !block.tex.split("\n").includes("$$")
  ) {
    return `$$\n${block.tex}\n$$`;
  }
}

function quote(block: QuoteBlock) {
  if (
    block.source === undefined &&
    block.attribution === undefined &&
    !block.text.includes("\r")
  ) {
    return block.text
      .split("\n")
      .map((line) => `> ${line}`)
      .join("\n");
  }
}

function fenced(block: ContentBlock) {
  return ["```atlas", JSON.stringify(block, null, 2), "```"].join("\n");
}
