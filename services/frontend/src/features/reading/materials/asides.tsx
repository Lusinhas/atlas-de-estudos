import { useId } from "react";
import type { Block } from "~/features/reading/publication";
import { Block as RichBlock } from "~/ui/content";
import { Table } from "~/ui/content/objects";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon } from "~/ui/elements";

export interface Heading {
  title: string;
  id: string;
}

export function Callout({ value }: { value: Block }) {
  const recap = value.title?.match(/^Retomada:\s*(.+)$/i);

  if (recap) {
    return (
      <aside className="st-material-recap">
        <header>
          <span className="st-glyph">
            <AtlasIcon name="compass" size={16} />
          </span>
          <div>
            <span className="st-label">Retomada</span>
            <strong>
              <Prose compact text={recap[1]} />
            </strong>
          </div>
        </header>
        <Prose text={value.text} />
      </aside>
    );
  }

  const example = value.title === "Exemplo";

  return (
    <aside className="st-material-note" data-example={example || undefined}>
      <strong>
        <AtlasIcon name={example ? "lesson" : "notebook"} size={16} />
        <Prose compact text={value.title} />
      </strong>
      <Prose text={value.text} />
    </aside>
  );
}

export function Comparison({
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
