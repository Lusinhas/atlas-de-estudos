import type { Question } from "~/features/questions/reader";
import { AtlasIcon, PanelSummary } from "~/ui/elements";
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
            <PanelSummary>
              <h2>
                <i>
                  <AtlasIcon name="lesson" size={21} />
                </i>{" "}
                Resolução do Atlas
              </h2>
              <span className="pr-solution-toggle press-feedback">
                <i className="pr-solution-arrow">
                  <AtlasIcon name="down" size={16} />
                </i>
                <span data-state="closed">
                  <span>Conferir resolução</span>
                  <span aria-hidden="true">Ver</span>
                </span>
                <span data-state="open">
                  <span>Recolher resolução</span>
                  <span aria-hidden="true">Recolher</span>
                </span>
              </span>
            </PanelSummary>
            <div className="disclosure-content">
              <Solution q={q} />
            </div>
          </details>
        </section>
      )}
    </>
  );
}
