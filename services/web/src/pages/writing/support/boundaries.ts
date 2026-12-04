import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";

import { direction, writingTask } from "@/ui/material/assessment/directions";

type Kind = "prose" | "quote" | "figure" | "table" | "heading" | "plain";

export function category(block: ContentBlock): Kind {
  switch (block.type) {
    case "quote":
    case "figure":
    case "table":
    case "heading":
      return block.type;
    case "paragraph":
      return block.role === "question" || assignment(block.text) ? "plain" : "prose";
    case "subitems":
      return block.items.every(
        (item) =>
          namedMaterial(item.label) &&
          item.blocks.every((part) => part.type === "quote"),
      )
        ? "prose"
        : "plain";
    case "list":
      return "prose";
    default:
      return "plain";
  }
}

export function assignment(input: string) {
  if (direction(input)) {
    return true;
  }

  return writingScenario(input);
}

export function beginsAssignment(input: string) {
  return writingTask(input) || writingScenario(input);
}

function writingScenario(input: string) {
  const text = plainTextFromMarkup(input).trim();

  return /^(?:imagine(?:-se| a seguinte situação| que,? ao)\b|coloque-se (?:no lugar|na posição)|você (?:é|foi|deve|deverá|poderá|e um grupo de colegas)\b|como mostram os textos\b)/iu.test(
    text,
  );
}

export function numberedPassage(block: ContentBlock) {
  return (
    (block.type === "paragraph" || block.type === "quote") &&
    /^\s*\[b\]\d+[.)]\[\/b\]\s+/iu.test(block.text)
  );
}

export function sourceNote(block: ContentBlock) {
  return (
    block.type === "paragraph" &&
    (/^\s*\[sup\]\d+\[\/sup\]/iu.test(block.text) ||
      /^\(?adaptad[oa]\)?\.?$/iu.test(plainTextFromMarkup(block.text).trim()))
  );
}

export function namedMaterial(title: string) {
  if (title.length > 100) {
    return false;
  }

  return /^(?:texto|figura|imagem|gráfico|tabela)\s+(?:[a-z]|\d+|[ivxlcdm]+)[.:]?$/iu.test(
    plainTextFromMarkup(title).trim(),
  );
}
