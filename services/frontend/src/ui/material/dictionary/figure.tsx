import { Inline } from "../content/inline";
import { ProseList } from "../content/prose";
import type { Dictionary } from "./terms";

export function DictionaryFigure({ item }: { item: Dictionary }) {
  return (
    <figure className="dictionary">
      <dl>
        {item.entries.map(({ term, paragraphs }) => (
          <div key={term.text}>
            <dt id={term.id}>
              <Inline text={term.text} />
            </dt>
            <dd>
              <ProseList blocks={paragraphs} />
            </dd>
          </div>
        ))}
      </dl>
      <figcaption>
        <ProseList blocks={item.sources} />
      </figcaption>
    </figure>
  );
}
