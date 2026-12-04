import type { LessonIntroductionDto } from "@atlas/core";

import { isRow } from "../../runtime";

export function withoutNote(blocks: unknown[], index: number) {
  const before = blocks.slice(0, index);

  if (index === blocks.length - 1) {
    return before;
  }

  const ids = new Set(
    blocks.flatMap((block) =>
      isRow(block) && block.type === "heading" && typeof block.id === "string"
        ? [block.id]
        : [],
    ),
  );
  const after = blocks
    .slice(index + 1)
    .map((block, offset) => anchored(block, index + offset + 2, ids));

  return [...before, ...after];
}

function anchored(block: unknown, position: number, ids: Set<string>) {
  if (!isRow(block) || block.type !== "heading" || block.id) {
    return block;
  }

  let id = `aula-secao-${position}`;

  while (ids.has(id)) {
    id += "-leitura";
  }

  return { ...block, id };
}

export function afterNote(intro: LessonIntroductionDto | undefined, index: number) {
  if (!intro || index >= intro.end) {
    return intro;
  }

  const shift = (offset: number) => offset - Number(index < offset);
  const start = shift(intro.start);
  const end = shift(intro.end);

  if (end <= start) {
    return undefined;
  }

  const breaks = intro.breaks?.filter((offset) => offset !== index).map(shift);
  const inner = breaks?.filter((offset) => offset > start);

  return { start, end, ...(inner?.length ? { breaks: inner } : {}) };
}
