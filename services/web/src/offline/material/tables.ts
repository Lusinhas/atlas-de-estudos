import type { ContentBlock, LessonStudyDto } from "@atlas/core";
import { formatStudyTables, notation } from "@atlas/core/notation";

export function localTables(blocks: ContentBlock[], course: string): ContentBlock[] {
  const format = (cell: string) => notation(cell, course);

  return blocks.map((block) => {
    if (block.type === "subitems") {
      return {
        ...block,
        items: block.items.map((item) => ({
          ...item,
          blocks: localTables(item.blocks, course),
        })),
      };
    }

    if (block.type !== "table") {
      return block;
    }

    return {
      ...block,
      caption: block.caption && format(block.caption),
      headers: block.headers.map(format),
      rows: block.rows.map((row) => row.map(format)),
    };
  });
}

export function localStudy(study: LessonStudyDto | null | undefined, course: string) {
  return study && formatStudyTables(study, (value) => notation(value, course));
}
