import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";

import { dictionaryAt } from "../dictionary/scan";
import type { Dictionary } from "../dictionary/terms";

type Paragraph = Extract<ContentBlock, { type: "paragraph" }>;
type Heading = Extract<ContentBlock, { type: "heading" }>;

export type Passage =
  | Dictionary
  | { type: "theme"; start: number; blocks: [Paragraph, Heading | Paragraph] }
  | { type: "sentence"; start: number; blocks: [Paragraph, Heading, Paragraph] };

export function passageAt(blocks: ContentBlock[], index: number): Passage | undefined {
  const lead = blocks[index];
  const next = blocks[index + 1];

  if (lead?.type === "heading") {
    return dictionaryAt(blocks, index) ?? undefined;
  }

  if (lead?.type !== "paragraph" || !next) {
    return;
  }

  if (next.type !== "heading" && next.type !== "paragraph") {
    return;
  }

  if (announcesSubject(lead.text, next.text)) {
    return { type: "theme", start: index, blocks: [lead, next] };
  }

  const tail = blocks[index + 2];

  if (
    next.type === "heading" &&
    tail?.type === "paragraph" &&
    lead.role === tail.role
  ) {
    if (continuesSentence(lead.text, next.text, tail.text)) {
      return { type: "sentence", start: index, blocks: [lead, next, tail] };
    }
  }
}

function announcesSubject(text: string, next: string) {
  if (!text.includes(":")) {
    return false;
  }

  const lead = plainTextFromMarkup(text).trimEnd();

  if (/(?:^|\s)(?:tema|temática|recorte temático)\s*:$/iu.test(lead)) {
    return true;
  }

  return (
    /\b(?:pergunta|questão)\s*:$/iu.test(lead) &&
    plainTextFromMarkup(next).trimEnd().endsWith("?")
  );
}

function continuesSentence(start: string, middle: string, end: string) {
  const article = /\b(?:o|a|os|as|do|da|dos|das|no|na|nos|nas|de|em|ao|aos)$/iu;

  return (
    article.test(plainTextFromMarkup(start).trimEnd()) &&
    /^\p{Ll}[\p{L}\p{M}\d -]*$/u.test(plainTextFromMarkup(middle).trim()) &&
    /^\p{Ll}/u.test(plainTextFromMarkup(end).trimStart())
  );
}

export function isFigureLabel(block: ContentBlock) {
  return (
    block.type === "paragraph" &&
    /^texto\s+(?:\d+|[ivxlcdm]+|[a-z])\s*[:.]?$/iu.test(
      plainTextFromMarkup(block.text).trim(),
    )
  );
}
