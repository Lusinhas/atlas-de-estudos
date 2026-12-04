import derivations from "../../../resources/derivations.json";
import { isRow } from "../../runtime";
import { tableNotation } from "./tables";

const edits: ReadonlyMap<string, string> = new Map(Object.entries(derivations));
const prose = new Set<unknown>([undefined, "body", "lead", "note"]);

export function explained(
  content: unknown,
  course: string,
  revisions = edits,
): unknown {
  if (!Array.isArray(content)) {
    return content;
  }

  return content.map((block) => {
    if (!isRow(block)) {
      return block;
    }

    if (block.type === "paragraph" && typeof block.text === "string") {
      const text = revisions.get(block.text);

      return text && prose.has(block.role) ? { ...block, text } : block;
    }

    if (block.type === "table") {
      return tableNotation(block, course);
    }

    if (block.type === "subitems" && Array.isArray(block.items)) {
      const items = block.items.map((item: unknown) =>
        isRow(item) && Array.isArray(item.blocks)
          ? { ...item, blocks: explained(item.blocks, course, revisions) }
          : item,
      );

      return { ...block, items };
    }

    return block;
  });
}
