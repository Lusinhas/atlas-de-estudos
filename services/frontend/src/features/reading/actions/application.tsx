import type { Study } from "~/features/reading/publication";
import { AtlasIcon } from "~/ui/elements";

export function Application({
  question,
}: {
  question: NonNullable<Study["application"]>;
}) {
  const source = [
    question.board,
    question.year,
    question.phase,
    question.number != null && `Questão ${question.number}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="st-application" id="questoes-da-unidade">
      <h2>Aplique na prova</h2>
      <a className="card" href={`/questoes/${question.questionId}`}>
        <span className="st-apply-copy">
          {source && <span className="eyebrow">{source}</span>}
          <strong>{question.title}</strong>
        </span>
        <span className="st-apply-action">
          Resolver questão <AtlasIcon name="arrow" size={16} />
        </span>
      </a>
    </section>
  );
}
