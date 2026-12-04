import type { ContentBlock } from "@atlas/core";
import { assessmentBlocks } from "@/ui/material/assessment/sequence";
import { collectionTitle, directed, sheetTitle } from "../sheets/titles";
import { beginsAssignment, namedMaterial } from "../support/boundaries";
import { collectionBlocks } from "../support/collection";
import { testimonyTitle } from "../testimonies/author";

type Heading = Extract<ContentBlock, { type: "heading" }>;
export type Section = {
  title: string;
  anchor?: string;
  group?: Heading;
  blocks: ContentBlock[];
};

export function sections(blocks: ContentBlock[]) {
  const parts: Section[] = [];
  let headings: Heading[] = [];

  for (const block of assessmentBlocks(collectionBlocks(blocks))) {
    if (block.type === "heading") {
      headings.push(block);
      continue;
    }

    if (block.type === "paragraph" && namedMaterial(block.text)) {
      headings.push({ type: "heading", level: 3, text: block.text });
      continue;
    }

    const part = placeHeadings(parts, headings, true);
    const content = "start" in block ? block.blocks : [block];

    appendContent(parts, part, content);
    headings = [];
  }

  placeHeadings(parts, headings, false);

  return parts.filter((part) => part.blocks.length > 0);
}

function placeHeadings(parts: Section[], headings: Heading[], followed: boolean) {
  const current = parts.at(-1);
  const first = headings[0];

  if (!first) {
    return current;
  }

  if (current && (!followed || headings.every((item) => item.level === 4))) {
    current.blocks.push(...headings);

    return current;
  }

  const group =
    headings[1] &&
    ((collectionTitle(first.text) && namedMaterial(headings[1].text)) ||
      testimonyTitle(first.text))
      ? first
      : undefined;
  const title = group ? (headings[1] ?? first) : first;
  const nested = headings
    .slice(group ? 2 : 1)
    .map((item) => ({ ...item, level: 4 as const }));
  const section: Section = {
    title: sheetTitle(title.text),
    anchor: title.id,
    group,
    blocks: nested,
  };

  parts.push(section);

  return section;
}

function appendContent(
  parts: Section[],
  current: Section | undefined,
  content: ContentBlock[],
) {
  let active = current;

  for (const block of content) {
    const named = active && namedMaterial(active.title);
    const command =
      block.type === "paragraph" &&
      (block.role === "question" ||
        (beginsAssignment(block.text) &&
          active?.blocks.some(
            (item) =>
              item.type === "source" ||
              item.type === "figure" ||
              (item.type !== "heading" && named),
          )));

    if (!active || (command && !directed(active.title))) {
      active = { title: command ? "Orientação de escrita" : "", blocks: [] };
      parts.push(active);
    }

    active.blocks.push(block);
  }
}
