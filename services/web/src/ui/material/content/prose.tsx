import type { ContentBlock } from "@atlas/core";
import { createElement } from "react";
import { citationLabel } from "../../metadata/source";
import { instruction } from "../documents/boundaries";
import { ReadingParagraph } from "../enumeration";
import { safeUrl } from "../media/assets";
import { PrintedEquation } from "../slices/equations";
import { Inline } from "./inline";

type ProseBlock = Exclude<
  ContentBlock,
  { type: "subitems" | "divider" | "table" | "figure" }
>;

export function Prose({
  block,
  support = false,
}: {
  block: ProseBlock;
  support?: boolean;
}) {
  switch (block.type) {
    case "paragraph": {
      const lead = support && instruction(block.text) ? " readingLead" : "";

      return (
        <ReadingParagraph
          className={`paragraph ${block.role}${lead}`}
          text={block.text}
        />
      );
    }
    case "heading":
      if (support && instruction(block.text)) {
        return (
          <p className="readingLead" id={block.id}>
            <Inline text={block.text} />
          </p>
        );
      }

      return createElement(
        `h${block.level}`,
        { id: block.id },
        <Inline text={block.text} />,
      );
    case "quote":
      return (
        <blockquote>
          <Inline text={block.text} />
          {(block.attribution || block.source) && (
            <cite>
              <Inline
                text={[block.attribution, block.source].filter(Boolean).join(" · ")}
              />
            </cite>
          )}
        </blockquote>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";

      return (
        <List>
          {block.items.map((item, i) => (
            <li key={i}>
              <Inline text={item} />
            </li>
          ))}
        </List>
      );
    }
    case "formula":
      return <PrintedEquation block={block} support={support} />;
    case "source": {
      const href = safeUrl(block.url);
      const text = citationLabel(block.text, block.provider, block.page);

      return (
        <p className="citation">
          {href ? (
            <a href={href} rel="noreferrer">
              <Inline text={text || "Consultar fonte"} />
            </a>
          ) : (
            <Inline text={text} />
          )}
        </p>
      );
    }
    case "callout":
      return (
        <aside className={`callout ${block.tone}`}>
          {block.title && <strong>{block.title}</strong>}
          <p>
            <Inline text={block.text} />
          </p>
        </aside>
      );
  }
}

export function ProseList({ blocks }: { blocks: ProseBlock[] }) {
  return blocks.map((block, position) => <Prose key={position} block={block} />);
}
