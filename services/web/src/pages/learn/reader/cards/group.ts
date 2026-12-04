import type { ReadingPart } from "../../study/types";
import type { Chapter } from "../structure";

import { roleOf } from "./role";
import type { Card, Role, Surface } from "./types";

export function readingCards(parts: ReadingPart[]) {
  const cards: Surface[] = [];
  let previous: Chapter | undefined;

  for (const part of parts) {
    if (part.kind !== "chapter") {
      cards.push(part);
      previous = undefined;
      continue;
    }

    const role = roleOf(part, previous);
    append(cards, part, role);

    previous = part;
  }

  return cards;
}

function append(cards: Surface[], chapter: Chapter, role: Role) {
  const last = cards.at(-1);

  if (last?.kind === "card" && belongsTo(last, chapter, role)) {
    last.chapters.push(chapter);

    return;
  }

  if (role === "theory" && last?.kind === "card" && last.role === "theory") {
    const previous = last.chapters.at(-1);
    const followsIntroduction = previous?.reading === "topic" && !chapter.reading;
    const startsTopic = chapter.level === 2 && chapter.title && previous?.blocks.length;

    if (!followsIntroduction && !startsTopic) {
      last.chapters.push(chapter);

      return;
    }
  }

  cards.push({ kind: "card", id: chapter.id, role, chapters: [chapter] });
}

function belongsTo(card: Card, chapter: Chapter, role: Role) {
  if (
    chapter.reading === "topic" &&
    (card.role === "theory" || card.role === "preface")
  ) {
    return true;
  }

  if (
    (card.role === "preface" || card.role === "theory") &&
    card.chapters.at(-1)?.reading === "topic" &&
    role === "theory" &&
    !chapter.title &&
    !chapter.sourceMarker
  ) {
    return true;
  }

  if (card.role === "opening" && role === "concept") {
    return true;
  }

  const opening = card.chapters[0];

  return (
    card.role === "method" &&
    role === "theory" &&
    opening !== undefined &&
    chapter.level > opening.level
  );
}
