import type { Study } from "~/features/reading/publication";
import { AtlasIcon } from "~/ui/elements";

interface Props {
  question: NonNullable<Study["application"]>;
}

export function Application({ question }: Props) {
  const source = [
    question.board,
    question.year,
    question.phase,
    question.number != null && `Questão ${question.number}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section
      className="st-panel st-application"
      id="questoes-da-unidade"
      aria-labelledby="titulo-aplicacao"
    >
      <header className="st-head">
        <h2 id="titulo-aplicacao">
          <AtlasIcon name="question" size={16} />
          Aplique na prova
        </h2>
      </header>
      <a className="st-row st-step" href={`/questoes/${question.questionId}`}>
        <span className="st-index" aria-hidden="true">
          <AtlasIcon name="exam" size={16} />
        </span>
        <span className="st-text">
          {source && <small>{source}</small>}
          <strong>{question.title}</strong>
        </span>
        <span className="st-cue">
          <span>Resolver questão</span>
          <AtlasIcon name="arrow" size={16} />
        </span>
      </a>
    </section>
  );
}
