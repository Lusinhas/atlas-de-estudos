import { Inline } from "@/ui/material";

import { ReadingPanel } from "../panels";
import type { References } from "../structure";
import type { citation } from "./format";
import { referenceRows } from "./rows";

export function Bibliography({ group }: { group: References }) {
  return (
    <div className="referenceGroup">
      <ReadingPanel
        id={group.id}
        className="lessonSources"
        icon="book"
        title="Fontes da aula"
        aliases={group.aliases}
      >
        <ul className="bibliography">
          {referenceRows(group.sources).map(({ key, item, descriptions }) => (
            <Reference key={key} item={item} descriptions={descriptions} />
          ))}
        </ul>
      </ReadingPanel>
    </div>
  );
}

function Reference({
  item,
  descriptions,
}: {
  item: ReturnType<typeof citation>;
  descriptions: string[];
}) {
  const title = (
    <>
      <span className="workTitle">
        <Inline text={item.title} />
        {item.href && (
          <span className="sourceArrow" aria-hidden="true">
            {"\u00a0↗"}
          </span>
        )}
      </span>
      {item.publisher && <small>{item.publisher}</small>}
    </>
  );
  const location = [
    item.page ? `Página ${item.page}` : "",
    item.accessedAt ? `Consulta em ${item.accessedAt}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="bibliographyRow" data-compact={!descriptions.length || undefined}>
      <div className="citationWork">
        {item.href ? (
          <a href={item.href} rel="noreferrer">
            {title}
          </a>
        ) : (
          title
        )}
        {location && <small className="sourceLocation">{location}</small>}
      </div>
      {descriptions.length > 0 && (
        <div className="citationNote">
          {descriptions.map((text) => (
            <p key={text}>
              <Inline text={text} />
            </p>
          ))}
        </div>
      )}
    </li>
  );
}
