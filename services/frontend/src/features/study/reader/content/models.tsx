import { useState } from "react";
import type { Study } from "~/features/study/reader/publication";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";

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
      <div className="st-strips">
        {rows.map((row, index) => (
          <div className="st-fraction" key={index === 0 ? "base" : "equivalent"}>
            <span role="img" aria-label={`${row.selected} sobre ${row.total}`}>
              <Prose compact text={`\\(\\frac{${row.selected}}{${row.total}}\\)`} />
            </span>
            <div role="img" aria-label={row.caption}>
              {Array.from({ length: row.total }, (_, j) => j + 1).map((part) => (
                <i key={part} data-filled={part <= row.selected} />
              ))}
            </div>
          </div>
        ))}
      </div>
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
  const [index, select] = useState(0);
  const step = model.steps[index];

  return (
    <section id="exemplo-guiado" className="st-paper st-guided">
      <h2>Outro exemplo guiado</h2>
      <h3>{model.title}</h3>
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
