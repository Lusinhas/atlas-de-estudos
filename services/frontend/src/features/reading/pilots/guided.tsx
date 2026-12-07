import { useState } from "react";
import type { Study } from "~/features/reading/publication";
import { keyed } from "~/ui/common/keys";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";

export function Guided({ model }: { model: NonNullable<Study["guided"]> }) {
  const [selection, select] = useState<number | null>(null);
  const index = selection ?? 0;
  const step = model.steps[index];

  return (
    <section id="estudo-guiado" className="window st-worked st-guided">
      <header className="st-head">
        <h2>
          <Icon name="lesson" size={16} />
          {model.title}
        </h2>
      </header>
      <div className="st-worked-body">
        <p className="st-lab-definition">
          <Prose compact text={model.definition} />
        </p>
        <p className="st-lab-invite">{model.invite}</p>
        <div className="st-lab">
          <fieldset className="st-lab-choices" aria-label={model.title}>
            {model.steps.map((s, i) => (
              <button
                type="button"
                key={s.label}
                aria-pressed={i === index}
                onClick={() => i !== index && select(i)}
              >
                {s.label}
              </button>
            ))}
          </fieldset>
          <div className="st-lab-panel" aria-live="polite">
            {step && <LabStep key={index} step={step} changed={selection !== null} />}
          </div>
        </div>
      </div>
    </section>
  );
}

type Step = NonNullable<Study["guided"]>["steps"][number];

function LabStep({ step, changed }: { step: Step; changed: boolean }) {
  return (
    <div className="st-lab-step" data-changed={changed || undefined}>
      <h3>{step.label}</h3>
      <dl>
        {keyed(step.rows).map(({ key, value: [term, description] }) => (
          <div key={key}>
            <dt>
              <Prose compact text={term} />
            </dt>
            <dd>
              <Prose compact text={description} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="st-lab-interpretation">
        <h4 className="eyebrow">Interpretação</h4>
        <p>
          <Prose compact text={step.explanation} />
        </p>
      </div>
    </div>
  );
}
