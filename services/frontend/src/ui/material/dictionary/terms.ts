import type { ContentBlock } from "@atlas/core";

type Heading = Extract<ContentBlock, { type: "heading" }>;
type Paragraph = Extract<ContentBlock, { type: "paragraph" }>;

export type Definition = { term: Heading; paragraphs: Paragraph[] };
type Source = Extract<ContentBlock, { type: "source" }>;

export type Dictionary = {
  type: "dictionary";
  start: number;
  blocks: ContentBlock[];
  entries: Definition[];
  sources: Source[];
};

export function numberedTerm(block?: ContentBlock) {
  if (block?.type !== "heading") {
    return;
  }

  const label = block.text.replace(/\[\/?(?:b|i|u)\]/giu, "").trim();
  const indexed = /^(.*?)(?:\[(sub|sup)\](\d+)\[\/\2\]|([₀-₉⁰¹²³⁴-⁹]+))$/iu.exec(label);
  const stem = indexed?.[1]?.trim();

  if (!stem || !/^[\p{L}\p{M}]+(?:[ ’'-][\p{L}\p{M}]+)*$/u.test(stem)) {
    return;
  }

  return {
    stem: stem.normalize("NFC").toLocaleLowerCase("pt-BR"),
    index: Number((indexed?.[3] ?? indexed?.[4])?.normalize("NFKC")),
  };
}
