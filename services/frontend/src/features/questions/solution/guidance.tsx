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
        <section className="pr-panel pr-solution" aria-label="Resolução do Atlas">
          <details className="disclosure" data-panel-colors>
            <PanelSummary>
              <h2>Resolução do Atlas</h2>
              <Toggle />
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

function Toggle() {
  return (
    <span className="button small pr-solution-toggle">
      <span data-state="closed">
        <span>Conferir resolução</span>
        <span aria-hidden="true">Ver</span>
      </span>
      <span data-state="open">
        <span>Recolher resolução</span>
        <span aria-hidden="true">Recolher</span>
      </span>
      <AtlasIcon name="down" size={16} />
    </span>
  );
}
