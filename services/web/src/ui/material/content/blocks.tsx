import type { ContentBlock } from "@atlas/core";
import type { ReactNode } from "react";
import { readingBlocks } from "../assessment";
import { DocumentFrame, documents } from "../documents";
import type { Document, ReadingNode as ReadingBlock } from "../documents/group";
import { type Assets, indexAssets } from "../media/assets";
import { Block, contentKey } from "../render";

type Subitems = (blocks: ContentBlock[]) => ReactNode;

export function Material({
  blocks,
  assets = {},
  support = false,
  renderItems,
}: {
  blocks: ContentBlock[];
  assets?: Assets;
  support?: boolean;
  renderItems?: Subitems;
}) {
  const nodes = readingBlocks(blocks, support);

  return (
    <MaterialReading
      nodes={support ? documents(nodes, false) : nodes}
      assets={assets}
      support={support}
      renderItems={renderItems}
    />
  );
}

export function MaterialReading({
  nodes,
  assets,
  support,
  renderItems,
  fold,
  packet = false,
}: {
  nodes: Array<ReadingBlock | Document>;
  assets: Assets;
  support: boolean;
  renderItems?: Subitems;
  fold?: "question" | "example";
  packet?: boolean;
}) {
  const byKey = indexAssets(assets);

  function render(block: ReadingBlock, i: number) {
    return (
      <Block
        key={contentKey(block, i)}
        block={block}
        assets={byKey}
        support={support}
        renderItems={renderItems}
      />
    );
  }

  return (
    <div className={packet ? "material documentPacket" : "material"}>
      {nodes.map((block, i) =>
        block.type === "document" ? (
          <DocumentFrame key={block.title?.id ?? i} document={block} fold={fold}>
            {block.body.map(render)}
          </DocumentFrame>
        ) : (
          render(block, i)
        ),
      )}
    </div>
  );
}
