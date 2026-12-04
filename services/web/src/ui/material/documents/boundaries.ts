import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";
import { introducesExcerpt } from "../assessment/directions";
import type { ReadingNode } from "./group";

const author =
  /^(?:por\s+)?\p{Lu}[\p{L}’'.-]*(?:\s+(?:(?:d[aeo]s?|e)\s+)?\p{Lu}[\p{L}’'.-]*){1,6}$/u;

export function byline(block: ContentBlock | undefined) {
  if (
    block?.type !== "source" ||
    !block.text ||
    block.url ||
    block.page ||
    block.provider
  ) {
    return;
  }

  const text = plainTextFromMarkup(block.text).trim();

  if (author.test(text)) {
    return block.text;
  }
}

export function instruction(text: string) {
  return (
    /^instru(?:ção|ções)\s*:/iu.test(plainTextFromMarkup(text).trim()) ||
    introducesExcerpt(text)
  );
}

export function stop(part: ReadingNode) {
  if (part.type === "heading") {
    return instruction(part.text) || documentLabel(part.text);
  }

  if (part.type === "paragraph") {
    return part.role === "question" || instruction(part.text);
  }

  return ["divider", "theme", "dictionary", "sentence", "subitems"].includes(part.type);
}

export function credited(part: ReadingNode): boolean {
  if (part.type === "endnotes") {
    return credited(part.reading);
  }

  if (part.type !== "excerpt") {
    return part.type === "source";
  }

  const last = part.quotes.at(-1);

  return Boolean(part.sources.length || last?.source || last?.attribution);
}

export function documentLabel(text: string) {
  return /^(?:texto|documento|fragmento)\s+(?:[ivxlcdm]+|\d+|[a-z])\s*[.:–-]?$/iu.test(
    plainTextFromMarkup(text).trim(),
  );
}
