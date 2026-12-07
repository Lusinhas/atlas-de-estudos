import type { ReactNode } from "react";
import { RichText } from "~/ui/content";
import type { Block } from "~/ui/practice/layout";
import { Reading, SourceCaption } from "~/ui/practice/layout/blocks";

interface SheetProps {
  kind: "instruction" | "source" | "theme";
  title?: string;
  children: ReactNode;
}

export function Sheet({ kind, title, children }: SheetProps) {
  if (!title) {
    return <div className="wr-lead">{children}</div>;
  }

  return (
    <article className="window wr-sheet" data-kind={kind}>
      <h3 className="window-title">{title}</h3>
      <div className="window-body">{children}</div>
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
          <SourceCaption source={last} />
        </figcaption>
      </figure>
    </div>
  );
}
