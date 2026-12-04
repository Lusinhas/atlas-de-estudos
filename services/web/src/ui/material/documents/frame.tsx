import { parseAtlasMarkup } from "@atlas/core";
import { createElement, type ReactNode } from "react";
import { Disclosure } from "../../actions/control";
import { Inline } from "../content/inline";
import { InsideFigure } from "../media/frame";
import type { Document, ReadingNode } from "./group";

interface Props {
  document: Document;
  fold?: "question" | "example";
  children: ReactNode;
}

export function DocumentFrame({ document, fold, children }: Props) {
  const { title, body } = document;
  const reading = (
    <InsideFigure value>
      <div className="documentBody">{children}</div>
    </InsideFigure>
  );

  if (!title) {
    return (
      <div className="readingDocument" data-untitled="">
        {reading}
      </div>
    );
  }

  const markup = parseAtlasMarkup(title.text.trim());
  const uniform = markup.length === 1 && markup[0]?.type === "em";
  const heading = createElement(
    `h${title.level}`,
    {
      id: title.id,
      className: "documentTitle",
      "data-uniform-emphasis": uniform || undefined,
    },
    <Inline text={title.text} />,
  );

  if (fold === "question" || (fold === "example" && length(body) >= 1200)) {
    const summary = (
      <>
        {heading}
        <span className="documentAction">
          <span className="whenClosed">Ler texto</span>
          <span className="whenOpen">Recolher texto</span>
        </span>
      </>
    );

    return (
      <Disclosure
        className="readingDocument documentFold"
        title={summary}
        open={fold === "question"}
      >
        {reading}
      </Disclosure>
    );
  }

  return (
    <section className="readingDocument">
      <header>{heading}</header>
      {reading}
    </section>
  );
}

function length(body: ReadingNode[]): number {
  return body.reduce((total, part) => {
    if (part.type === "excerpt") {
      return total + part.quotes.reduce((sum, q) => sum + q.text.length, 0);
    }

    if (part.type === "endnotes") {
      return total + length([part.reading]);
    }

    return (
      total + ("text" in part && typeof part.text === "string" ? part.text.length : 0)
    );
  }, 0);
}
