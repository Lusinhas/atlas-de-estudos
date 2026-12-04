import { useId } from "react";
import { Icon } from "@/ui";
import { Inline } from "@/ui/material";

import { labeled } from "../text";
import type { Study } from "../types";
import { LabReading } from "./reading";
import { useLaboratory } from "./selection";

type Lab = NonNullable<Study["guided"]>;

export function Guided({ lab }: { lab: Lab }) {
  const { index, last, direction, row, frame, surface, changed, select, finish } =
    useLaboratory();
  const panel = useId();
  const current = lab.steps[index];
  const previous = lab.steps[last];

  if (!current) {
    return null;
  }

  return (
    <section className="studyPanel studyLab">
      <header className="studyHead">
        <h2>
          <Icon name="compass" size={19} />
          <Inline text={lab.title} />
        </h2>
      </header>
      {lab.definition && (
        <p className="labDefinition">
          <Inline text={lab.definition} />
        </p>
      )}
      {lab.invite && (
        <p className="labIntro">
          <Inline text={lab.invite} />
        </p>
      )}
      <div className="labSheet">
        <fieldset className="labControls" aria-label="Etapas do estudo guiado">
          <div className="labChoices" ref={row}>
            {labeled(lab.steps, (step) => step.label).map(
              ({ value: step, index: i, key }) => (
                <button
                  type="button"
                  className="studyControl"
                  key={key}
                  aria-controls={panel}
                  aria-pressed={index === i}
                  onClick={() => select(i)}
                >
                  <Inline text={step.label} />
                </button>
              ),
            )}
          </div>
        </fieldset>
        <div className="labStage" ref={frame} data-direction={direction}>
          {previous && (
            <div
              key={`out-${index}-${last}`}
              className="labLeaving"
              aria-hidden="true"
              inert
              onAnimationEnd={(event) => finish(event.animationName)}
            >
              <LabReading step={previous} />
            </div>
          )}
          <div ref={surface} id={panel} aria-live="polite" aria-atomic="true">
            <div key={index} className={changed.current ? "labEntering" : undefined}>
              <LabReading step={current} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
