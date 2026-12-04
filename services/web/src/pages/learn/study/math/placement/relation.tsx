import type { ContentBlock, FormulaRelationDto } from "@atlas/core";

import type { Chapter } from "../../../reader/structure";
import type { Insert, ReadingPart } from "../../types";
import { matchesTerms, Relation } from "../notation";

export function withRelation(parts: ReadingPart[], relation: FormulaRelationDto) {
  const panel: Insert = {
    kind: "study",
    id: "leia-a-relacao",
    title: "Leia a relação",
    content: <Relation relation={relation} />,
  };
  const index = parts.findIndex(
    (part) =>
      part.kind === "chapter" &&
      part.title === "Relação" &&
      part.blocks.some((block) => belongsTo(block, relation)),
  );
  const chapter = parts[index];

  if (chapter?.kind !== "chapter") {
    return [...parts, panel];
  }

  const replacement = replaceChapter(chapter, panel, relation);

  return [...parts.slice(0, index), ...replacement, ...parts.slice(index + 1)];
}

function replaceChapter(chapter: Chapter, panel: Insert, relation: FormulaRelationDto) {
  const start = chapter.blocks.findIndex((block) => belongsTo(block, relation));
  const before = chapter.blocks.slice(0, start);
  const after = chapter.blocks
    .slice(start)
    .filter((block) => !belongsTo(block, relation));
  const parts: ReadingPart[] = [];

  if (before.length) {
    parts.push({ ...chapter, blocks: before });
  }

  const alias = !before.length && chapter.id !== panel.id ? chapter.id : undefined;

  parts.push({ ...panel, alias });

  if (after.length) {
    parts.push({
      ...chapter,
      id: `${chapter.id}-continua`,
      title: undefined,
      anchor: undefined,
      blocks: after,
    });
  }

  return parts;
}

function belongsTo(block: ContentBlock, relation: FormulaRelationDto) {
  if (block.type === "paragraph") {
    return block.text === relation.spoken || block.text === relation.interpretation;
  }

  return block.type === "table" && matchesTerms(block, relation.terms, "Termo");
}
