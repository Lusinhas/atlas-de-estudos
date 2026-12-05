import type { ContentBlock, SubitemsBlock } from "@atlas/core";
import type { ReactNode } from "react";

import { AssessmentPassage, type Passage, readingBlocks } from "../assessment";
import { Prose } from "../content/prose";
import { numeral } from "../enumeration/roman";
import type { ContentAsset } from "../media/assets";
import { Figure } from "../media/figures";
import { Table } from "../media/tables";
import { type Endnotes, NotedReading } from "../notes";
import { type Excerpt, Quotation } from "../quotes";

type Subitems = (blocks: ContentBlock[]) => ReactNode;
type ReadingBlock = ContentBlock | Excerpt | Passage | Endnotes;

export function Block({
  block,
  assets,
  renderItems,
  support,
}: {
  block: ReadingBlock;
  support: boolean;
  assets: Record<string, ContentAsset>;
  renderItems?: Subitems;
}) {
  switch (block.type) {
    case "dictionary":
    case "theme":
    case "sentence":
      return <AssessmentPassage passage={block} />;
    case "endnotes":
      return <NotedReading item={block} />;
    case "excerpt":
      return <Quotation item={block} />;
    case "figure":
      return <Figure block={block} assets={assets} />;
    case "table":
      return <Table block={block} />;
    case "subitems":
      return (
        <dl className="materialParts" data-lettered={lettered(block.items)}>
          {keyed(block.items).map(({ item, key, label }) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>
                {renderItems
                  ? renderItems(item.blocks)
                  : readingBlocks(item.blocks, support).map((child, j) => (
                      <Block
                        key={contentKey(child, j)}
                        block={child}
                        assets={assets}
                        support={support}
                      />
                    ))}
              </dd>
            </div>
          ))}
        </dl>
      );
    case "divider":
      return <hr />;
    default:
      return <Prose block={block} support={support} />;
  }
}

export function contentKey(block: ReadingBlock, position: number) {
  return block.type === "heading" && block.id ? block.id : position;
}

function lettered(items: SubitemsBlock["items"]) {
  if (items.every(({ label }) => /^[a-z]$/u.test(label))) {
    return true;
  }

  return items.every(({ label }) => /^(?:[A-Za-z][.)]?|\([A-Za-z]\))$/u.test(label))
    ? "printed"
    : false;
}

function keyed(items: SubitemsBlock["items"]) {
  const uses = new Map<string, number>();

  const roman =
    items.length > 1 &&
    items.every(({ label }, i) => {
      const number = label.trim().replace(/^[([]|[.)\]]$/gu, "");

      return number === numeral(i + 1);
    });

  return items.map((item, index) => {
    const occurrence = (uses.get(item.label) ?? 0) + 1;
    uses.set(item.label, occurrence);

    return {
      item,
      key: `${item.label}-${occurrence}`,
      label: roman ? `${numeral(index + 1)}.` : item.label,
    };
  });
}
