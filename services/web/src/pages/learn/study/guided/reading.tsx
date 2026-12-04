import { Inline } from "@/ui/material";

import { labeled } from "../text";
import type { Study } from "../types";

type Step = NonNullable<Study["guided"]>["steps"][number];

export function LabReading({ step }: { step: Step }) {
  return (
    <div className="labData">
      <h3>
        <Inline text={step.label} />
      </h3>
      {step.rows.length > 0 && (
        <dl>
          {labeled(step.rows, ([name]) => name).map(({ value: [name, value], key }) => (
            <div key={key}>
              <dt>
                <Inline text={name} />
              </dt>
              <dd>
                <Inline text={value} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {step.explanation && (
        <div className="labReading">
          <h4>Interpretação</h4>
          <p>
            <Inline text={step.explanation} />
          </p>
        </div>
      )}
    </div>
  );
}
