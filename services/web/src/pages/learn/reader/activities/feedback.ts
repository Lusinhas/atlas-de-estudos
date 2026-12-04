import type { ContentBlock, ListBlock, ParagraphBlock } from "@atlas/core";

export function feedback(
  steps: ListBlock,
  paragraphs: ParagraphBlock[],
): ContentBlock[] {
  const lines = steps.items.map(normalize);
  const whole = lines.join(" ");
  const conclusion = paragraphs.find(
    (paragraph) => normalize(paragraph.text) === lines.at(-1),
  );
  const extra = paragraphs.filter(
    (paragraph) => !whole.includes(normalize(paragraph.text)),
  );

  if (!conclusion) {
    return [steps, ...extra];
  }

  const items = steps.items.slice(0, -1);
  const reasoning = items.length ? [{ ...steps, items }] : [];

  return [
    ...reasoning,
    ...extra,
    { type: "callout", title: "Resposta", tone: "success", text: conclusion.text },
  ];
}

export function isQuestion(block?: ContentBlock): block is ParagraphBlock {
  return block?.type === "paragraph" && block.role === "question";
}

export function isBody(block?: ContentBlock): block is ParagraphBlock {
  return block?.type === "paragraph" && block.role === "body";
}

function normalize(text: string) {
  return text.trim().replace(/\s+/gu, " ");
}
