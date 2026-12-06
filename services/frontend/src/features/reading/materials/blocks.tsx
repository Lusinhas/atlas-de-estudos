import { Compass } from "lucide-react";
import { useId } from "react";
import type { Block, Study } from "~/features/reading/publication";
import { keyed } from "~/ui/common/keys";
import { Block as RichBlock } from "~/ui/content";
import { Table } from "~/ui/content/objects";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon } from "~/ui/elements";

interface Heading {
  title: string;
  id: string;
}

export function ReadingText({
  blocks,
  heading,
}: {
  blocks: Block[];
  heading?: Heading;
}) {
  return (
    <div className="rich">
      {keyed(blocks).map(({ key, value }, i) => {
        const next = blocks[i + 1];
        const comparison =
          value.type === "paragraph" &&
          next?.type === "table" &&
          typeof next.caption === "string";
        if (comparison) {
          return (
            <Comparison key={key} description={value} table={next} heading={heading} />
          );
        }

        if (
          value.type === "table" &&
          typeof value.caption === "string" &&
          blocks[i - 1]?.type === "paragraph"
        ) {
          return null;
        }

        if (value.type === "table" && heading && value.caption === heading.title) {
          return <Comparison key={key} table={value} heading={heading} />;
        }

        if (value.type === "callout") {
          const recap = value.title?.match(/^Retomada:\s*(.+)$/i);
          if (recap) {
            return (
              <aside className="st-material-recap" key={key}>
                <header>
                  <span>
                    <Compass size={21} strokeWidth={1.65} aria-hidden="true" />
                  </span>
                  <div>
                    <small>Retomada</small>
                    <strong>
                      <Prose compact text={recap[1]} />
                    </strong>
                  </div>
                </header>
                <Prose text={value.text} />
              </aside>
            );
          }

          return (
            <aside
              className="st-material-note"
              data-example={value.title === "Exemplo" || undefined}
              key={key}
            >
              <strong>
                <AtlasIcon
                  name={value.title === "Exemplo" ? "lesson" : "notebook"}
                  size={20}
                />
                <Prose compact text={value.title} />
              </strong>
              <Prose text={value.text} />
            </aside>
          );
        }

        return <RichBlock key={key} value={value} />;
      })}
    </div>
  );
}

function Comparison({
  description,
  table,
  heading,
}: {
  description?: Block;
  table: Block;
  heading?: Heading;
}) {
  const id = useId();
  const shared = heading?.title === table.caption ? heading : undefined;

  return (
    <section className="st-comparison">
      {!shared && (
        <h4 id={id}>
          <Prose compact text={table.caption} />
        </h4>
      )}
      {description && <RichBlock value={description} />}
      <Table
        item={{ ...table, caption: undefined }}
        labelledBy={shared?.id ?? id}
        rowHeaders
      />
    </section>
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
