import type { Chapter } from "../structure";

import type { Role } from "./types";

const titles = new Map<string, Role>([
  ["rever em aulas anteriores", "review"],
  ["como escolher o método", "method"],
  ["primeiro olhar", "opening"],
  ["resolução comentada", "example"],
]);

export function roleOf(chapter: Chapter, previous?: Chapter): Role {
  if (chapter.style !== "theory") {
    return chapter.style;
  }

  if (chapter.reading === "topic") {
    return "theory";
  }

  const title = chapter.title?.trim() || "";
  const known = titles.get(title.toLocaleLowerCase("pt-BR"));

  if (known) {
    return known;
  }

  const first = chapter.blocks[0];
  const afterOpening = previous?.title === "Primeiro olhar";

  if (
    first?.type === "paragraph" &&
    first.role === "body" &&
    afterOpening &&
    chapter.level > previous.level
  ) {
    return "concept";
  }

  if (
    chapter.title &&
    first?.type === "paragraph" &&
    first.role === "lead" &&
    chapter.blocks.every(
      (block) => block.type === "paragraph" && block.role !== "question",
    )
  ) {
    return "preface";
  }

  if (first?.type === "paragraph" && first.role === "question") {
    return "exercise";
  }

  return "theory";
}
