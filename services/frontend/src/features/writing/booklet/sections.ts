import type { ContentBlock } from "@atlas/core";
import { plainTextFromMarkup } from "@atlas/core/markup";
import { beginsAssignment, namedMaterial } from "../support/boundaries";

type Kind = "opening" | "passage" | "assignment" | "other";
type Heading = Extract<ContentBlock, { type: "heading" }>;

export interface Part {
  kind: Kind;
  heading?: Heading;
  blocks: ContentBlock[];
}

export function bookletParts(blocks: ContentBlock[]) {
  const parts: Part[] = [];
  let current: Part | undefined;

  for (const block of blocks) {
    const kind = block.type === "heading" ? headingKind(block) : undefined;

    if (kind && block.type === "heading") {
      current = { kind, heading: block, blocks: [] };
      parts.push(current);
      continue;
    }

    if (current?.kind === "passage" && isAssignment(block)) {
      current = { kind: "assignment", blocks: [] };
      parts.push(current);
    }

    if (!current) {
      current = { kind: "other", blocks: [] };
      parts.push(current);
    }

    current.blocks.push(block);
  }

  return parts;
}

function headingKind(block: Heading): Kind | undefined {
  const text = plainTextFromMarkup(block.text).trim().replace(/[:.]$/u, "");

  if (/^apresentação do caderno$/iu.test(text)) {
    return "opening";
  }

  if (namedMaterial(text)) {
    return "passage";
  }

  if (
    /^(?:produção (?:de texto|textual)|redação|proposta de redação|instruções para (?:a )?redação)$/iu.test(
      text,
    )
  ) {
    return "assignment";
  }

  return undefined;
}

function isAssignment(block: ContentBlock) {
  return (
    block.type === "paragraph" &&
    (block.role === "question" || beginsAssignment(block.text))
  );
}

export function openingParagraphs(blocks: ContentBlock[]) {
  return blocks.flatMap((block): ContentBlock[] => {
    if (block.type !== "paragraph" || block.text.length < 650) {
      return [block];
    }

    const segments = new Intl.Segmenter("pt", { granularity: "sentence" });
    const groups: string[] = [];
    let text = "";

    for (const { segment } of segments.segment(block.text)) {
      text += segment;

      if (text.length >= 260 && balanced(text)) {
        groups.push(text.trim());
        text = "";
      }
    }

    if (text.trim()) {
      groups.push(text.trim());
    }

    return groups.map((value) => ({ ...block, text: value }));
  });
}

function balanced(text: string) {
  return ["i", "b", "u", "sup", "sub"].every(
    (tag) => text.split(`[${tag}]`).length === text.split(`[/${tag}]`).length,
  );
}
