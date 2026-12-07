import type { ReactNode } from "react";
import type { Study } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon } from "~/ui/elements";

export function Formulas({ study }: { study: Study }) {
  const guide = study.formulaGuide;
  const relation = study.formulaRelation;

  return (
    <>
      {relation && (
        <Sheet id="relacao-da-aula" title="Leia a relação">
          <RichText value={[{ type: "formula", tex: relation.tex, display: true }]} />
          <p>{relation.spoken}</p>
          <RichText value={relation.interpretation} />
          <Terms pairs={relation.terms} />
        </Sheet>
      )}
      {guide && (
        <Sheet id="formulas-da-aula" title="Fórmulas da aula">
          <RichText value={guide.idea} />
          <div className="st-equations">
            <RichText value={guide.notes?.join("\n\n")} />
            <RichText
              value={guide.equations.map((tex) => ({ type: "formula", tex }))}
            />
          </div>
          <h3 className="eyebrow">Símbolos da fórmula</h3>
          <Terms pairs={guide.symbols} symbols />
        </Sheet>
      )}
    </>
  );
}

function Sheet({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="window st-paper st-formulas">
      <header className="st-head">
        <h2>
          <AtlasIcon name="exam" size={16} />
          {title}
        </h2>
      </header>
      <div className="st-formulas-body">{children}</div>
    </section>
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
