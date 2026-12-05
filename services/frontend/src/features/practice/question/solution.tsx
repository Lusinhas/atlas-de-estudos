import type { QuestionDetailDto } from "@atlas/core";
import { useId, useState } from "react";

import { Button, FoldLabel, Icon } from "@/ui";

import { Commentary } from "./commentary";

export function Solution({ item }: { item: QuestionDetailDto & { hints?: string[] } }) {
  const [opened, setOpened] = useState(0);
  const raw: unknown = item.hints ?? item.metadata?.hints;
  const hints = Array.isArray(raw)
    ? [
        ...new Set(
          raw.flatMap((hint: unknown) =>
            typeof hint === "string" && hint.trim() ? [hint.trim()] : [],
          ),
        ),
      ].slice(0, 2)
    : [];
  const title = useId();
  const action = useId();

  return (
    <>
      {hints.length > 0 && (
        <section className="solutionCard paper" aria-label="Pistas graduais">
          <ol aria-live="polite">
            {hints.slice(0, opened).map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ol>
          {opened < hints.length && (
            <Button variant="light" onClick={() => setOpened(opened + 1)}>
              {opened === 0 ? "Revelar primeira pista" : "Revelar próxima pista"}
            </Button>
          )}
        </section>
      )}
      {opened >= hints.length && (
        <section className="solutionCard" aria-labelledby={title}>
          <details className="answerDisclosure">
            <summary
              className="solutionHead"
              aria-labelledby={action}
              data-press-group=""
            >
              <h2 aria-labelledby={title}>
                <span className="solutionName">
                  <span className="solutionMark">
                    <Icon name="book" size={21} />
                  </span>
                  <span id={title}>Resolução do Atlas</span>
                </span>
                <span id={action} className="foldAction solutionToggle" data-relief="">
                  <FoldLabel
                    closed={<ToggleText full="Conferir resolução" short="Ver" />}
                    open={<ToggleText full="Recolher resolução" short="Recolher" />}
                  />
                </span>
              </h2>
            </summary>
            <div className="foldBody">
              <Commentary item={item} />
            </div>
          </details>
        </section>
      )}
    </>
  );
}

function ToggleText({ full, short }: { full: string; short: string }) {
  return (
    <>
      <span className="toggleFull">{full}</span>
      <span className="toggleShort" aria-hidden="true">
        {short}
      </span>
    </>
  );
}
