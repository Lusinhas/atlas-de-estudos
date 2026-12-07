import { Block, Facts, Jump, Rail } from "~/features/practice/layout";
import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { caption, formatCount } from "~/ui/practice";
import type { Exam } from "./exam";

interface Props {
  exam: Exam;
  questions: Listing<Question>;
}

export function Summary({ exam, questions }: Props) {
  const first = questions.items[0];
  const context = new URLSearchParams({ caderno: exam.id });

  return (
    <Rail label="Sobre o caderno">
      <Block title="Sobre o caderno">
        <Facts
          items={[
            ["Instituição", exam.institution.name ?? exam.institution.shortName],
            ["Ano", exam.year],
            ["Fase", exam.phase],
            ["Caderno", caption(exam.booklet)],
            ["Questões", available(exam, questions.total)],
          ]}
        />
      </Block>
      <Block title="Próximo passo">
        {first && (
          <Jump href={`/questoes/${first.id}?${context}`}>
            Resolver a questão {first.code ?? first.number}
          </Jump>
        )}
        <Jump href="/simulados">Montar um simulado</Jump>
      </Block>
    </Rail>
  );
}

function available(exam: Exam, total: number) {
  const original = Number(exam.metadata?.totalOriginal ?? total);
  const count = formatCount(total);

  return original > total ? `${count} de ${formatCount(original)}` : count;
}
