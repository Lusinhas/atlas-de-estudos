import { useId } from "react";
import { Inline } from "../content/inline";
import { ReadingParagraph } from "../enumeration";
import { Quotation } from "../quotes/figure";
import { NoteCalls } from "./calls";
import type { Endnotes } from "./group";

export function NotedReading({ item }: { item: Endnotes }) {
  const calls = new NoteCalls(useId(), item.entries);
  const { reading } = item;

  return (
    <>
      {reading?.type === "excerpt" && <Quotation item={reading} notes={calls} />}
      {reading?.type === "paragraph" && (
        <ReadingParagraph
          className="paragraph body"
          text={reading.text}
          notes={calls}
        />
      )}
      <aside className="passageNotes" aria-label="Notas de vocabulário">
        <p className="notesTitle">Vocabulário</p>
        <dl className="vocabularyNotes">
          {item.entries.map((entry, index) => (
            <div key={calls.target(index)}>
              <dt id={calls.target(index)} tabIndex={-1}>
                <span className="noteNumber">{entry.number}</span>
                <span className="noteTerm">
                  <Inline text={entry.word} />:
                </span>
              </dt>
              <dd>
                <Inline text={entry.definition} />
              </dd>
            </div>
          ))}
        </dl>
      </aside>
    </>
  );
}
