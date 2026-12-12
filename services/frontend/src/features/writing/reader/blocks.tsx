import type { ReactNode } from "react";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";
import { type Block, Citation, Reading } from "~/ui/practice";

interface SheetProps {
  kind: "instruction" | "source" | "theme";
  title: string;
  children: ReactNode;
}

const marks = { instruction: "edit", source: "lesson", theme: "note" };

export function Sheet({ kind, title, children }: SheetProps) {
  return (
    <article className="wr-sheet" data-kind={kind}>
      <header className="sheet-head">
        <h3>
          <Icon name={marks[kind]} size={20} />
          {title}
        </h3>
      </header>
      <div className="wr-sheet-body">{children}</div>
    </article>
  );
}

export function Subject({ children }: { children: ReactNode }) {
  return (
    <div className="wr-subject">
      <span className="label">Tema</span>
      {children}
    </div>
  );
}

export function SourceReading({ blocks }: { blocks: Block[] }) {
  const last = blocks.at(-1);
  const body = blocks.slice(0, -1);

  if (last?.type !== "source" || !body.every((block) => block.type === "paragraph")) {
    return <Reading blocks={blocks} />;
  }

  return (
    <div className="pr-reading">
      <figure>
        <RichText value={body} />
        <figcaption>
          <Citation text={last.text} href={last.url} />
        </figcaption>
      </figure>
    </div>
  );
}
