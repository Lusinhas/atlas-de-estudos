import { Box } from "~/features/reading/boxes";
import type { Study } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";

export function Formulas({ study }: { study: Study }) {
  const guide = study.formulaGuide;
  const relation = study.formulaRelation;

  return (
    <>
      {relation && (
        <Box
          id="relacao-da-aula"
          title="Leia a relação"
          icon="exam"
          className="st-formulas"
        >
          <RichText value={[{ type: "formula", tex: relation.tex, display: true }]} />
          <p>{relation.spoken}</p>
          <RichText value={relation.interpretation} />
          <Terms pairs={relation.terms} />
        </Box>
      )}
      {guide && (
        <Box
          id="formulas-da-aula"
          title="Fórmulas da aula"
          icon="exam"
          className="st-formulas"
        >
          <RichText value={guide.idea} />
          <div className="st-equations">
            <RichText value={guide.notes?.join("\n\n")} />
            <RichText
              value={guide.equations.map((tex) => ({ type: "formula", tex }))}
            />
          </div>
          <h3 className="st-label">Símbolos da fórmula</h3>
          <Terms pairs={guide.symbols} symbols />
        </Box>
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
