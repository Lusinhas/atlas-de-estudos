import { Block, Facts, Jump, Rail } from "~/features/practice/layout";
import { caption, webAddress } from "~/ui/practice";
import type { Exam } from "./exam";

export function Summary({ exam }: { exam: Exam }) {
  const source = webAddress(exam.sourceUrl);
  const answers = webAddress(exam.answerUrl);

  return (
    <Rail label="Sobre o caderno">
      <Block title="Sobre o caderno">
        <Facts
          items={[
            ["Instituição", exam.institution.name ?? exam.institution.shortName],
            ["Fase", exam.phase],
            ["Caderno", caption(exam.booklet)],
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
        <Jump href="/simulados">Montar simulado</Jump>
      </Block>
    </Rail>
  );
}
