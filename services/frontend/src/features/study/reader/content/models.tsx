import { useState } from "react";
import type { Study } from "~/features/study/reader/publication";
import { RichText } from "~/ui/content";

export function Fractions({ model }: { model: NonNullable<Study["fractionModel"]> }) {
  const rows = model.equivalent ? [model, model.equivalent] : [model];
  const equivalent =
    model.equivalent &&
    model.selected * model.equivalent.total === model.total * model.equivalent.selected;
  return (
    <figure className="st-fractions">
      <strong>{equivalent ? "Frações equivalentes" : "Representação da fração"}</strong>
      {rows.map((f) => (
        <div className="st-fraction" key={f.total}>
          <span role="img" aria-label={`${f.selected} sobre ${f.total}`}>
            {f.selected}
            <hr />
            {f.total}
          </span>
          <div role="img" aria-label={f.caption}>
            {Array.from({ length: f.total }, (_, j) => j + 1).map((part) => (
              <i key={part} data-filled={part <= f.selected} />
            ))}
          </div>
        </div>
      ))}
      <figcaption>{model.equivalent?.caption ?? model.caption}</figcaption>
    </figure>
  );
}

export function Guided({ model }: { model: NonNullable<Study["guided"]> }) {
  const [index, select] = useState(0);
  const step = model.steps[index];
  return (
    <section className="st-paper">
      <h2>{model.title}</h2>
      <RichText value={model.definition} />
      <p>{model.invite}</p>
      <div className="st-actions">
        {model.steps.map((s, i) => (
          <button
            type="button"
            key={s.label}
            aria-pressed={i === index}
            onClick={() => select(i)}
          >
            {s.label}
          </button>
        ))}
      </div>
      {step && (
        <div className="st-change" key={index} aria-live="polite">
          <RichText
            value={[
              { type: "table", headers: ["Dados", "Interpretação"], rows: step.rows },
            ]}
          />
          <RichText value={step.explanation} />
        </div>
      )}
    </section>
  );
}
