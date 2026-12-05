import { useState } from "react";
import type { Question } from "~/features/questions/reader";
import { Icon } from "~/ui/elements";
import { Solution } from "./explanation";
import { Hints } from "./hints";

export function Guidance({ q }: { q: Question }) {
  const [expanded, expand] = useState(false);
  const hints = q.hints ?? [];

  return (
    <>
      {hints.length > 0 && <Hints items={hints} />}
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
