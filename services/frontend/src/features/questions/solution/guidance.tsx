import type { Question } from "~/features/questions/reader";
import { Icon } from "~/ui/elements";
import { Solution } from "./explanation";
import { Hints } from "./hints";

export function Guidance({ q }: { q: Question }) {
  const hints = q.hints ?? [];

  return (
    <>
      {hints.length > 0 && <Hints items={hints} />}
      {(q.solution || q.hasSolution) && (
        <section className="pr-card pr-solution" aria-label="Resolução do Atlas">
          <details className="disclosure">
            <summary>
              <h2>
                <i>
                  <Icon name="lesson" size={21} />
                </i>{" "}
                Resolução do Atlas
              </h2>
              <span className="pr-solution-toggle">
                <Icon name="down" size={16} />
                <span data-state="closed">
                  <span>Conferir resolução</span>
                  <span aria-hidden="true">Ver</span>
                </span>
                <span data-state="open">
                  <span>Recolher resolução</span>
                  <span aria-hidden="true">Recolher</span>
                </span>
              </span>
            </summary>
            <div className="disclosure-content">
              <Solution q={q} />
            </div>
          </details>
        </section>
      )}
    </>
  );
}
