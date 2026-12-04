import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";

import { direction } from "../assessment/directions";
import type { Definition } from "./terms";

export function entryAt(blocks: ContentBlock[], start: number) {
  const term = blocks[start];

  if (term?.type !== "heading") {
    return;
  }

  const paragraphs: Definition["paragraphs"] = [];

  for (let index = start + 1; index < blocks.length; index += 1) {
    const block = blocks[index];
    const plain = block?.type === "paragraph" && block.role === "body";
    const quote = block?.type === "quote" && !block.source && !block.attribution;

    if ((!plain && !quote) || startsCommand(block.text)) {
      break;
    }

    paragraphs.push({ type: "paragraph", role: "body", text: block.text });
  }

  return paragraphs.length ? { term, paragraphs } : undefined;
}

export function headword(text: string) {
  const word = plainTextFromMarkup(text).trim().toLocaleLowerCase("pt-BR");

  return /^[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*$/u.test(word) ? word : undefined;
}

export function citesHeadword(entry: Definition, credit: string) {
  const word = headword(entry.term.text);
  const reference = plainTextFromMarkup(credit).trim().toLocaleLowerCase("pt-BR");

  return (
    word !== undefined &&
    reference.startsWith(`${word}. in:`) &&
    /\bdicionário\b/u.test(reference)
  );
}

function startsCommand(value: string) {
  const text = plainTextFromMarkup(value).trim();

  return (
    /[?？]$/u.test(text) ||
    /^(?:assinale|responda|indique|explique|classifique|identifique|marque|selecione)\b/iu.test(
      text,
    ) ||
    direction(text)
  );
}
