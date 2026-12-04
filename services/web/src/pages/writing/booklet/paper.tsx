import type { ContentBlock } from "@atlas/core";
import { type Assets, Inline, Material } from "@/ui/material";
import { FoldIcon } from "@/ui/symbols";
import { keyed } from "../presentation";
import { PromptSheets } from "../sheets";
import { PromptReading } from "../support";
import { BookletDirections } from "./directions";
import { bookletParts, openingParagraphs, type Part } from "./sections";

interface Props {
  blocks: ContentBlock[];
  assets: Assets;
}

export function Booklet({ blocks, assets }: Props) {
  const parts = bookletParts(blocks);

  return (
    <div className="examBooklet">
      {keyed(parts, (part) => part.heading?.text ?? part.kind).map(({ item, key }) => (
        <BookletPart key={key} part={item} assets={assets} />
      ))}
    </div>
  );
}

function BookletPart({ part, assets }: { part: Part; assets: Assets }) {
  const { heading, blocks } = part;

  switch (part.kind) {
    case "opening":
      return (
        <section id={heading?.id} className="bookletOpening">
          <h3>
            <Inline text={heading?.text ?? ""} />
          </h3>
          <Material blocks={openingParagraphs(blocks)} assets={assets} />
        </section>
      );
    case "passage":
      return <BookletPassage part={part} assets={assets} />;
    case "assignment":
      return (
        <section className="bookletAssignment" id={heading?.id}>
          {heading && (
            <h3>
              <Inline text={heading.text} />
            </h3>
          )}
          <BookletDirections blocks={blocks} assets={assets} />
        </section>
      );
    default:
      return <PromptSheets blocks={blocks} assets={assets} />;
  }
}

function BookletPassage({ part, assets }: { part: Part; assets: Assets }) {
  const { heading, blocks } = part;
  const first = blocks[0];
  const chapter = first?.type === "heading" ? first : null;

  return (
    <details id={heading?.id} className="bookletPassage" open>
      <summary>
        <h3>
          <span className={chapter ? "bookletLabel" : undefined}>
            <Inline text={heading?.text ?? ""} />
          </span>
          {chapter && (
            <span id={chapter.id}>
              <Inline text={chapter.text} />
            </span>
          )}
        </h3>
        <FoldIcon />
      </summary>
      <PromptReading
        blocks={chapter ? blocks.slice(1) : blocks}
        assets={assets}
        material
      />
    </details>
  );
}
