import type { ContentBlock } from "@atlas/core";
import { Material } from "@/ui/material";

import { keyed } from "../presentation/blocks";

import { TableReference, tableReference } from "./reference";

const license = /\bCC\s+(?:BY(?:-(?:NC|ND|SA)){0,2}|0)\s+\d+(?:\.\d+)?/iu;

export function Credits({
  blocks,
  compact = false,
}: {
  blocks: ContentBlock[];
  compact?: boolean;
}) {
  return keyed(blocks, (block) => JSON.stringify(block)).map(({ item: block, key }) => {
    const terms =
      block.type === "source" &&
      block.url &&
      /^https?:\/\/(?:www\.)?creativecommons\.org\/(?:licenses|publicdomain)\//iu.test(
        block.url,
      ) &&
      license.exec(block.text ?? "");

    if (!terms) {
      const reference = compact && tableReference(block);

      return reference ? (
        <TableReference key={key} {...reference} />
      ) : (
        <Material key={key} blocks={[block]} />
      );
    }

    return (
      <details key={key} className="promptLicense">
        <summary>Licença {terms[0]}</summary>
        <Material blocks={[block]} />
      </details>
    );
  });
}
