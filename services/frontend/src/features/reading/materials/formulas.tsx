import type { Study } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";

export function Formulas({ study }: { study: Study }) {
  const guide = study.formulaGuide;
  const relation = study.formulaRelation;

  return (
    <>
      {relation && (
        <section id="relacao-da-aula" className="st-paper st-formulas">
          <h2>Leia a relação</h2>
          <RichText value={[{ type: "formula", tex: relation.tex, display: true }]} />
          <p>{relation.spoken}</p>
          <RichText value={relation.interpretation} />
          <Terms pairs={relation.terms} />
        </section>
      )}
      {guide && (
        <section id="formulas-da-aula" className="st-paper st-formulas">
          <h2>Fórmulas da aula</h2>
          <RichText value={guide.idea} />
          <div className="st-equations">
            <RichText value={guide.notes?.join("\n\n")} />
            <RichText
              value={guide.equations.map((tex) => ({ type: "formula", tex }))}
            />
          </div>
          <h3>Símbolos da fórmula</h3>
          <Terms pairs={guide.symbols} symbols />
        </section>
      )}
    </>
  );
}

export function Terms({
  pairs,
  symbols,
}: {
  pairs: [string, string][];
  symbols?: boolean;
}) {
  return (
    <dl className="st-terms">
      {pairs.map(([term, value]) => (
        <div key={term}>
          <dt>
            {symbols ? (
              <Prose compact text={`\\(${term}\\)`} />
            ) : (
              <RichText value={term} />
            )}
          </dt>
          <dd>
            <RichText value={value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
