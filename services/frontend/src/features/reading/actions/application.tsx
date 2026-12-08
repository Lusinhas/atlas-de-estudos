import { Box } from "~/features/reading/boxes";
import type { Study } from "~/features/reading/publication";
import { labelled } from "~/ui/common";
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
  const facts = items.filter(([, value]) => value);
  const action = (
    <a className="button" href={`/questoes/${question.questionId}`}>
      Resolver questão
      <Icon name="arrow" size={16} />
    </a>
  );

  return (
    <Box
      id="questoes-da-unidade"
      title="Aplique na prova"
      icon="question"
      className="st-application"
      foot={action}
    >
      <p className="st-application-title">{question.title}</p>
      {facts.length > 0 && (
        <dl className="facts">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt>{labelled(term)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Box>
  );
}
