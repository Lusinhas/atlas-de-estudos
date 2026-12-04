import type { QuestionDetailDto } from "@atlas/core";
import { useId } from "react";

import { FoldLabel, Icon } from "@/ui";

import { Commentary } from "./commentary";

export function Solution({ item }: { item: QuestionDetailDto }) {
  const title = useId();
  const action = useId();

  return (
    <section className="solutionCard" aria-labelledby={title}>
      <details className="answerDisclosure">
        <summary className="solutionHead" aria-labelledby={action} data-press-group="">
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
