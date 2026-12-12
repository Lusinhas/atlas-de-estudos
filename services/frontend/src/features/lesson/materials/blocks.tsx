import { ProseCopy, useProse } from "~/features/lesson/prose";
import type { Block, Study } from "~/features/lesson/publication";
import { keyed } from "~/ui/common/keys";
import { Block as RichBlock } from "~/ui/content";
import { Callout, Comparison, type Heading } from "./asides";

export function ReadingText({
  blocks,
  heading,
}: {
  blocks: Block[];
  heading?: Heading;
}) {
  const prose = useProse(blocks);

  if (prose?.html !== undefined) {
    return <ProseCopy prose={prose} />;
  }

  return (
    <div className="rich" data-prose={prose?.key}>
      {keyed(blocks).map(({ key }, index) => part(key, blocks, index, heading))}
    </div>
  );
}

export function readingBlocks(blocks: Block[], guide: Study["formulaGuide"]) {
  if (!guide?.equations.length) {
    return blocks;
  }

  const start = blocks.findIndex(
    (block, i) =>
      block.type === "paragraph" &&
      block.text === guide.idea &&
      guide.equations.every((equation, j) => {
        const next = blocks[i + j + 1];
        return next?.type === "formula" && next.tex === equation;
      }),
  );

  if (start < 0) {
    return blocks;
  }

  const end = start + 1 + guide.equations.length;
  const table = blocks[end];
  const repeatsSymbols =
    table?.type === "table" &&
    JSON.stringify(table.rows) === JSON.stringify(guide.symbols);

  return [...blocks.slice(0, start), ...blocks.slice(end + Number(repeatsSymbols))];
}

function part(key: string, blocks: Block[], index: number, heading?: Heading) {
  const value = blocks[index];
  const next = blocks[index + 1];

  if (value.type === "paragraph" && captioned(next)) {
    return <Comparison key={key} description={value} table={next} heading={heading} />;
  }

  if (captioned(value) && blocks[index - 1]?.type === "paragraph") {
    return null;
  }

  if (value.type === "table" && heading && value.caption === heading.title) {
    return <Comparison key={key} table={value} heading={heading} />;
  }

  if (value.type === "callout") {
    return <Callout key={key} value={value} />;
  }

  return <RichBlock key={key} value={value} />;
}

function captioned(block?: Block): block is Block {
  return block?.type === "table" && typeof block.caption === "string";
}
