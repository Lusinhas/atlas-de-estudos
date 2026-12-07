import type { Block } from "~/ui/practice/layout";

export interface Part {
  title?: string;
  kind: "source" | "instruction" | "theme";
  blocks: Block[];
}

export function parts(blocks: Block[]) {
  const result: Part[] = [];

  for (const block of blocks) {
    if (block.type === "heading") {
      const title = block.text?.trim() ?? "";
      const kind = /^(?:proposta de )?redação$/iu.test(title) ? "theme" : "source";
      result.push({ title, kind, blocks: [] });
      continue;
    }

    let part = result.at(-1);

    if (
      !part ||
      (part.blocks.at(-1)?.type === "source" && block.type === "paragraph")
    ) {
      part = {
        title: part ? "Orientação de escrita" : undefined,
        kind: "instruction",
        blocks: [],
      };
      result.push(part);
    }

    part.blocks.push(block);
  }

  return result;
}
