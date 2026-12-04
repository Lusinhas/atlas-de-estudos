import { digest, isRow } from "../../runtime";

export async function signature(blocks: readonly unknown[]) {
  const text = [];

  for (const block of blocks) {
    if (!isRow(block) || typeof block.text !== "string") {
      return null;
    }

    if (block.type === "heading") {
      text.push([block.type, block.level, block.text]);
    } else if (block.type === "paragraph") {
      text.push([block.type, block.role ?? "body", block.text]);
    } else {
      return null;
    }
  }

  return digest(JSON.stringify(text));
}
