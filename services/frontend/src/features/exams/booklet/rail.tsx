import { Block, Facts, Jump, Rail } from "~/features/practice/layout";
import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { caption, formatCount, webAddress } from "~/ui/practice";
import type { Exam } from "./exam";

interface Props {
  exam: Exam;
  questions: Listing<Question>;
}

export function Summary({ exam, questions }: Props) {
  const source = webAddress(exam.sourceUrl);
  const answers = webAddress(exam.answerUrl);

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
        {source && (
          <Jump href={source} external label="Abrir prova original (abre em nova aba)">
            Abrir prova original
          </Jump>
        )}
        {answers && (
          <Jump href={answers} external label="Consultar gabarito (abre em nova aba)">
            Consultar gabarito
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
