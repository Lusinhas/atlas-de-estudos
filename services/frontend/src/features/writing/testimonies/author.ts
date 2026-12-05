import { plainTextFromMarkup } from "@atlas/core";
import type { Section } from "../prompt/sections";

export function testimonyTitle(title: string) {
  return /^(?:depoimentos|testemunhos)$/iu.test(plainTextFromMarkup(title).trim());
}

export function speaker(part: Section) {
  const [bio, ...content] = part.blocks;
  const title = plainTextFromMarkup(part.title).trim();

  if (!title || bio?.type !== "paragraph" || !content.some((b) => b.type === "quote")) {
    return;
  }

  const match = /^\[b\]([^[]+)\[\/b\]([.,:]?\s*)([\s\S]*)$/u.exec(bio.text);
  const name = match?.[1];

  if (!name || (name !== title && !name.startsWith(`${title}, `))) {
    return;
  }

  const detail = match?.[3] ?? "";

  return { name, detail: detail.replace(/^\p{Ll}/u, (letter) => letter.toUpperCase()) };
}
