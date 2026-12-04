import { useContext } from "react";
import { Inline } from "../content/inline";
import { ProseList } from "../content/prose";
import { ReadingParagraph } from "../enumeration";
import { InsideFigure } from "../media/frame";
import type { NoteCalls } from "../notes/calls";
import type { Excerpt } from "./group";

export function Quotation({ item, notes }: { item: Excerpt; notes?: NoteCalls }) {
  const embedded = useContext(InsideFigure);
  const last = item.quotes.at(-1);
  const credit = [last?.attribution, last?.source].filter(Boolean).join(" · ");

  const text = (
    <blockquote className={embedded ? "supportQuote" : undefined}>
      {item.quotes.map((quote, position) => (
        <ReadingParagraph key={position} text={quote.text} notes={notes} />
      ))}
    </blockquote>
  );
  const attribution = (
    <>
      {credit && (
        <cite>
          <Inline text={credit} />
        </cite>
      )}
      <ProseList blocks={item.sources} />
    </>
  );
  const credited = Boolean(credit || item.sources.length);

  if (embedded) {
    return (
      <>
        {text}
        {credited && <div className="supportAttribution">{attribution}</div>}
      </>
    );
  }

  return (
    <figure className="excerpt">
      {text}
      {credited && <figcaption>{attribution}</figcaption>}
    </figure>
  );
}
