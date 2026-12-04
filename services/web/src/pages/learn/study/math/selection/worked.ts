import type { ContentBlock, FormulaGuideDto } from "@atlas/core";

import type { Chapter } from "../../../reader/structure";
import type { ReadingPart } from "../../types";
import { exampleAnchor } from "../placement/match";

export function isolateWorked(parts: ReadingPart[], guide?: FormulaGuideDto) {
  const example = guide?.example;
  const aliases = new Set<string>();

  if (!guide || !example) {
    return { theory: parts, aliases: [] };
  }

  const texts = new Set([
    example.prompt,
    example.method,
    example.answer,
    ...example.notes,
    example.figure?.edition ?? "",
  ]);
  const theory = parts.flatMap((part): ReadingPart[] => {
    if (part.kind !== "chapter" || !part.blocks.some((b) => exampleAnchor(b, guide))) {
      return [part];
    }

    const blocks = part.blocks.filter((block) => !matches(block, guide, texts));

    if (blocks.length) {
      return [{ ...part, blocks }];
    }

    for (const id of addresses(part)) {
      aliases.add(id);
    }

    return [];
  });

  return { theory, aliases: Array.from(aliases) };
}

function matches(block: ContentBlock, guide: FormulaGuideDto, texts: Set<string>) {
  return block.type === "paragraph" || block.type === "callout"
    ? texts.has(block.text)
    : exampleAnchor(block, guide);
}

function addresses(part: Chapter) {
  return [part.id, part.anchor, ...(part.aliases ?? [])].filter((id): id is string =>
    Boolean(id),
  );
}
