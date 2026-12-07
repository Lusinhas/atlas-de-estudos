import type { Study } from "~/features/reading/publication";
import { Data } from "~/features/study/layout";
import { Icon } from "~/ui/elements";

interface Props {
  question: NonNullable<Study["application"]>;
}

export function Application({ question }: Props) {
  const items: [string, string][] = [
    ["Banca", question.board ?? ""],
    ["Ano", question.year ? String(question.year) : ""],
    ["Fase", question.phase ?? ""],
    ["Questão", question.number != null ? String(question.number) : ""],
  ];

  return (
    <section
      className="st-panel st-application"
      id="questoes-da-unidade"
      aria-labelledby="titulo-aplicacao"
    >
      <header className="st-head">
        <h2 id="titulo-aplicacao">
          <Icon name="question" size={16} />
          Aplique na prova
        </h2>
        <Data items={items.filter(([, value]) => value)} />
      </header>
      <div className="st-reference">
        <p>{question.title}</p>
        <a className="button" href={`/questoes/${question.questionId}`}>
          Resolver questão
          <Icon name="arrow" size={16} />
        </a>
      </div>
    </section>
  );
}
