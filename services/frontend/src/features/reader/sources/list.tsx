import type { Reading } from "~/features/lesson/publication";
import { Icon, PanelSummary } from "~/ui/elements";
import { bibliography, sourceAnchor, type Work } from "./works";

export function Sources({ data }: { data: Reading }) {
  const works = bibliography(data);
  const count = works.size === 1 ? "1 obra" : `${works.size} obras`;
  const id = sourceAnchor(data);
  const titleId = `${id}-titulo`;

  if (!works.size) {
    return null;
  }

  return (
    <details
      id={id}
      className="sheet st-box st-sources disclosure"
      aria-labelledby={titleId}
      data-panel-colors
    >
      <PanelSummary className="sheet-head">
        <h2 id={titleId} className="st-box-title">
          <Icon name="book" size={16} />
          <span className="st-box-name">Fontes da aula</span>
        </h2>
        <span className="sheet-label">{count}</span>
        <Icon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <div className="sheet-body">
          <ul className="st-bibliography">
            {Array.from(works, ([key, work]) => (
              <Entry key={key} work={work} />
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}

function Entry({ work }: { work: Work }) {
  return (
    <li>
      {work.href ? (
        <a href={work.href} target="_blank" rel="noreferrer">
          <span>{work.title}</span>
          <span className="visually-hidden"> (abre em nova aba)</span>
          <Icon name="externalFile" size={16} />
        </a>
      ) : (
        <strong>{work.title}</strong>
      )}
      {work.author && <small>{work.author}</small>}
      {work.notes.size > 0 && <p>{[...work.notes].join(" ")}</p>}
      <p className="st-cited">Citada em: {[...work.places].join(", ")}</p>
    </li>
  );
}
