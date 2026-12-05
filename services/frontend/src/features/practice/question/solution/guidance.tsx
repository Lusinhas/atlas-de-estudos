import { useState } from "react";
import type { Question } from "~/features/practice/question/reader";
import { Icon } from "~/ui/elements";
import { Solution } from "./explanation";

export function Guidance({ q }: { q: Question }) {
  const [shown, reveal] = useState(0);
  const [expanded, expand] = useState(false);
  const hints = q.hints ?? [];

  return (
    <>
      {hints.length > 0 && (
        <section className="pr-card pr-pad">
          <h2>Pistas</h2>
          <ol>
            {hints.slice(0, shown).map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ol>
          {shown < hints.length && (
            <button
              type="button"
              className="pr-button"
              onClick={() => reveal((n) => n + 1)}
            >
              {shown ? "Revelar próxima pista" : "Revelar primeira pista"}
            </button>
          )}
        </section>
      )}
      {(q.solution || q.hasSolution) && (
        <section aria-label="Resolução do Atlas">
          <details
            className="pr-card pr-solution"
            onToggle={(event) => expand(event.currentTarget.open)}
          >
            <summary>
              <h2>
                <i>
                  <Icon name="lesson" size={19} />
                </i>{" "}
                Resolução do Atlas
              </h2>
              <span className="pr-solution-toggle">
                <Icon name="down" size={16} />
                <span>{expanded ? "Recolher resolução" : "Conferir resolução"}</span>
                <span aria-hidden="true">{expanded ? "Recolher" : "Ver"}</span>
              </span>
            </summary>
            <Solution q={q} />
          </details>
        </section>
      )}
    </>
  );
}
