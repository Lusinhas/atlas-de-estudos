import type { ContentBlock } from "@atlas/core";
import { notation } from "@atlas/core/notation";
import derivations from "../../../services/api/resources/derivations.json";
import { calculation } from "./calculation";
import { paragraph } from "./paragraph";

const revisions = new Map(Object.entries(derivations));
const reviewed = new Set(revisions.values());
const maths = /\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/gu;

export function revise(block: ContentBlock, course: string): ContentBlock {
  const format = (text: string) => notation(text, course);

  switch (block.type) {
    case "paragraph":
      return {
        ...block,
        text:
          block.role === "question"
            ? format(block.text)
            : explanation(block.text, course),
      };
    case "formula":
      return { ...block, tex: calculation(block.tex, block.display !== false) };
    case "callout":
      return { ...block, text: explanation(block.text, course) };
    case "list":
      return { ...block, items: block.items.map(format) };
    case "table":
      return { ...block, rows: block.rows.map((row) => row.map(format)) };
    case "subitems":
      return {
        ...block,
        items: block.items.map((item) => ({
          ...item,
          blocks: item.blocks.map((child) => revise(child, course)),
        })),
      };
    default:
      return block;
  }
}

function explanation(text: string, course: string) {
  const original = revisions.get(text);

  if (original) {
    return original;
  }

  if (reviewed.has(text)) {
    return text;
  }

  return paragraph(notation(text, course)).replace(maths, (_token, display, inline) => {
    const tex = calculation(display ?? inline, display !== undefined);

    return display === undefined ? `\\(${tex}\\)` : `\\[${tex}\\]`;
  });
}
