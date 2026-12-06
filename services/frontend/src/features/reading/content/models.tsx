import { useState } from "react";
import type { Study } from "~/features/reading/publication";
import { keyed } from "~/ui/common/keys";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";

export function Fractions({ model }: { model: NonNullable<Study["fractionModel"]> }) {
  const rows = model.equivalent ? [model, model.equivalent] : [model];
  const equivalent =
    model.equivalent &&
    model.selected * model.equivalent.total === model.total * model.equivalent.selected;

  return (
    <figure id="representacao-fracoes" className="st-fractions">
      <figcaption>
        {equivalent ? "Frações equivalentes" : "Representação da fração"}
      </figcaption>
      <dl className="st-strips">
        {rows.map((row, index) => (
          <div className="st-fraction" key={index === 0 ? "base" : "equivalent"}>
            <dt>
              <span role="img" aria-label={`${row.selected} sobre ${row.total}`}>
                <Prose compact text={`\\(\\dfrac{${row.selected}}{${row.total}}\\)`} />
              </span>
            </dt>
            <dd role="img" aria-label={row.caption}>
              {Array.from({ length: row.total }, (_, j) => j + 1).map((part) => (
                <i key={part} data-filled={part <= row.selected} />
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <p className="st-caption">
        {equivalent && model.total === 4 && model.equivalent?.total === 8 ? (
          <>
            <b>Cada quarto vale dois oitavos.</b> A área azul é a mesma nas duas barras.
          </>
        ) : (
          (model.equivalent?.caption ?? model.caption)
        )}
      </p>
    </figure>
  );
}

export function Guided({ model }: { model: NonNullable<Study["guided"]> }) {
  const [selection, select] = useState<number | null>(null);
  const index = selection ?? 0;
  const step = model.steps[index];

  return (
    <section id="estudo-guiado" className="st-worked st-box">
      <header>
        <h2>
          <Icon name="lesson" size={30} />
          {model.title}
        </h2>
      </header>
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
        {step && (
          <div
            className={selection === null ? undefined : "st-change"}
            key={index}
            aria-live="polite"
          >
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
              <h4>Interpretação</h4>
              <p>
                <Prose compact text={step.explanation} />
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
