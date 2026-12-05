import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";

type Paragraph = Extract<ContentBlock, { type: "paragraph" }>;
export type Part = {
  index: number;
  label: string;
  print: string;
  paragraph: Paragraph;
};

export function printedLabel(block?: ContentBlock) {
  if (block?.type !== "paragraph" || !["body", "question"].includes(block.role)) {
    return;
  }

  const marker = /^[ \t]*(?:\[b\])?(?:\(([a-z])\)|([a-z])([.)]))(?:\[\/b\])?[ \t]*/u;
  const match = marker.exec(block.text);

  if (!match) {
    return;
  }

  const text = block.text.slice(match[0].length);
  const label = match[1] ?? match[2];

  if (label && text.trim() && !marker.test(text) && !/^\s*[+×=÷−⇌→]/u.test(text)) {
    const print = match[1] ? `(${label})` : match[3] === "." ? `${label}.` : label;

    return { label, print, paragraph: { ...block, text } };
  }
}

export function questionText(text: string) {
  const plain = plainTextFromMarkup(text);

  return (
    plain.includes("?") ||
    /\b(?:determine|calcule|resolva|responda|apresente|indique|justifique|identifique|explique|considere|descreva|cite|demonstre|mostre|escreva|obtenha|encontre|aponte|represente|compare|faça)\b/iu.test(
      plain,
    )
  );
}

export function hasProse(text: string) {
  const prose = text.replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\[\/?[a-z]+\]/gu, " ");

  return /\p{L}{2,}[^\p{L}]+\p{L}{2,}/u.test(prose);
}

export function continues(previous: ContentBlock | undefined, block: ContentBlock) {
  return (
    previous?.type === "paragraph" &&
    block.type === "paragraph" &&
    block.role === "body" &&
    !previous.text.trimEnd().match(/[.!?;:]$/u) &&
    /^\p{Ll}/u.test(plainTextFromMarkup(block.text).trimStart())
  );
}
