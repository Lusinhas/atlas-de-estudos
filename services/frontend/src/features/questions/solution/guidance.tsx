import { useEffect, useRef } from "react";
import type { Question } from "~/features/questions/reader";
import { Icon, PanelSummary } from "~/ui/elements";
import { Solution } from "./explanation";
import { Hints } from "./hints";

export function Guidance({ q }: { q: Question }) {
  const hints = q.hints ?? [];

  return (
    <>
      {hints.length > 0 && <Hints items={hints} />}
      {(q.solution || q.hasSolution) && <Resolution q={q} />}
    </>
  );
}

function Resolution({ q }: { q: Question }) {
  const panel = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (location.hash === "#resolucao" && panel.current) {
      panel.current.open = true;
    }
  }, []);

  return (
    <section
      id="resolucao"
      className="pr-panel pr-solution"
      aria-label="Resolução do Atlas"
    >
      <details ref={panel} className="disclosure" data-panel-colors>
        <PanelSummary className="sheet-head">
          <h2>Resolução do Atlas</h2>
          <Toggle />
        </PanelSummary>
        <div className="disclosure-content">
          <Solution q={q} />
        </div>
      </details>
    </section>
  );
}

function Toggle() {
  return (
    <span className="button small pr-solution-toggle">
      <span className="swap">
        <span data-state="closed">Conferir resolução</span>
        <span data-state="open">Recolher resolução</span>
      </span>
      <Icon name="down" size={16} />
    </span>
  );
}
