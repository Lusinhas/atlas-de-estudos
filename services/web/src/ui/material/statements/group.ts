import type { ContentBlock, SubitemsBlock } from "@atlas/core";
import { continues, type Part } from "./labels";

export function grouped(blocks: ContentBlock[], labels: Map<number, Part>) {
  const result: ContentBlock[] = [];
  const plain = [...labels.values()].every((item) => item.print === item.label);
  let items: SubitemsBlock["items"] | undefined;

  for (const [index, block] of blocks.entries()) {
    const part = labels.get(index);
    const preceding = items?.at(-1)?.blocks;

    if (part) {
      if (!items || part.label === "a") {
        items = [];
        result.push({ type: "subitems", items });
      }

      const label = !plain && part.print === part.label ? `${part.label})` : part.print;
      items.push({ label, blocks: [part.paragraph] });
    } else if (preceding && continues(preceding.at(-1), block)) {
      preceding.push(block);
    } else {
      items = undefined;
      result.push(block);
    }
  }

  return result;
}
