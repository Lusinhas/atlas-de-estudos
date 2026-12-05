import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";

type Paragraph = Extract<ContentBlock, { type: "paragraph" }>;
type Rules = Extract<ContentBlock, { type: "subitems" | "list" }>;

export interface Rubric {
  introduction: ContentBlock[];
  notice: Paragraph;
  rules: Rules;
  remaining: ContentBlock[];
}

export function rubric(blocks: ContentBlock[]): Rubric | undefined {
  const at = blocks.findIndex(
    (block) =>
      block.type === "paragraph" &&
      /^atenção\b.*\b(?:anulad[ao]|anulação)\b/iu.test(
        plainTextFromMarkup(block.text).trim(),
      ),
  );
  const notice = blocks[at];
  const rules = blocks[at + 1];

  if (
    notice?.type === "paragraph" &&
    (rules?.type === "subitems" || rules?.type === "list")
  ) {
    return {
      introduction: blocks.slice(0, at),
      notice,
      rules,
      remaining: blocks.slice(at + 2),
    };
  }
}

export function genreNote(block?: ContentBlock) {
  if (block?.type !== "paragraph" || !/^(?:body|note)$/u.test(block.role)) {
    return;
  }

  const match = /^\[b\]([^[\]\n]{2,55})\[\/b\]\s+((?:é|consiste)\s+[\s\S]*)$/iu.exec(
    block.text.trim(),
  );

  if (match?.[1] && match[2]) {
    const definition = match[2];

    return {
      term: match[1],
      definition: definition.charAt(0).toLocaleUpperCase("pt-BR") + definition.slice(1),
    };
  }
}
