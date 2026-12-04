import type { ContentBlock, SubitemsBlock } from "./schema";

export function plainTextFromBlocks(blocks: ContentBlock[]): string {
  const parts: (string | undefined)[] = [];
  const pending = [...blocks].reverse();

  for (let block = pending.pop(); block; block = pending.pop()) {
    if (block.type === "subitems") {
      const children = block.items.flatMap((item) => item.blocks);
      pending.push(...children.reverse());
    } else {
      parts.push(...words(block));
    }
  }

  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function words(block: Exclude<ContentBlock, SubitemsBlock>) {
  switch (block.type) {
    case "source":
    case "paragraph":
    case "heading":
      return [block.text];
    case "quote":
      return [block.text, block.attribution];
    case "callout":
      return [block.title, block.text];
    case "formula":
      return [block.label];
    case "figure":
      return [block.asset.alt, block.asset.caption];
    case "list":
      return block.items;
    case "table":
      return [block.caption, ...(block.headers ?? []), ...block.rows.flat()];
    case "divider":
      return [];
  }
}
