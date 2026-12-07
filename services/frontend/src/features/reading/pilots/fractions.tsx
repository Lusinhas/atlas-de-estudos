import type { Study } from "~/features/reading/publication";
import { Prose } from "~/ui/content/prose";

export function Fractions({ model }: { model: NonNullable<Study["fractionModel"]> }) {
  const rows = model.equivalent ? [model, model.equivalent] : [model];
  const equivalent =
    model.equivalent &&
    model.selected * model.equivalent.total === model.total * model.equivalent.selected;

  return (
    <figure id="representacao-fracoes" className="st-fractions">
      <figcaption className="st-label">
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
            <dd
              role="img"
              aria-label={row.caption ?? `${row.selected} de ${row.total} partes`}
            >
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
