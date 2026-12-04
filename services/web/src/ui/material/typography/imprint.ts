import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";
import { documentLabel, instruction } from "../documents/boundaries";

export function printedDocuments(blocks: ContentBlock[]): ContentBlock[] {
  return blocks.map((block, i) => {
    if (block.type !== "paragraph" || block.role === "question") {
      return block;
    }

    if (documentLabel(block.text)) {
      return { type: "heading", level: 3, text: block.text };
    }

    if (block.role !== "body") {
      return block;
    }

    if (printedHeading(blocks, i, block.text)) {
      return { type: "heading", level: 3, text: block.text };
    }

    if (imprint(block.text)) {
      return { type: "source", text: block.text };
    }

    return block;
  });
}

function printedHeading(blocks: ContentBlock[], index: number, title: string) {
  const lead = blocks[index - 1];
  const next = blocks[index + 1];
  const text = plainTextFromMarkup(title).trim();

  if (
    !(lead && (lead.type === "paragraph" || lead.type === "heading")) ||
    !instruction(lead.text) ||
    next?.type !== "paragraph" ||
    next.role !== "body" ||
    !/^[\p{Lu}\d][^.!?:;\n]{0,72}$/u.test(text)
  ) {
    return false;
  }

  for (const block of blocks.slice(index + 2)) {
    if (block.type === "source") {
      return true;
    }

    if (
      block.type !== "paragraph" ||
      block.role !== "body" ||
      instruction(block.text)
    ) {
      break;
    }

    if (imprint(block.text)) {
      return true;
    }
  }

  return false;
}

function imprint(text: string) {
  const value = plainTextFromMarkup(text).trim();

  return (
    /^\([^()\n]{4,340}\)\.?$/u.test(value) &&
    /(?:,\s*(?:1[5-9]|20)\d{2}\b|\b(?:idem|ibidem),?\s+p\.\s*\d)/iu.test(value)
  );
}
