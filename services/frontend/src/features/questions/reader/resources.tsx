import { Block, Facts, Jump, Rail } from "~/features/practice/layout";
import { Notes } from "~/features/questions/notes";
import { caption, examLink, webAddress } from "~/ui/practice";
import type { Question } from "./question";

interface Props {
  q: Question;
  href: string;
  notes: boolean;
}

export function Resources({ q, href, notes }: Props) {
  const source = webAddress(q.sourceUrl);

  return (
    <Rail label="Caderno e prova">
      <Block title="Caderno da prova" label="Caderno da prova">
        <Facts
          items={[
            ["Prova", `${q.exam.institution.shortName} ${q.exam.year}`],
            ["Caderno", caption(q.exam.booklet) || q.exam.title],
            ["Fase", q.exam.phase],
          ]}
        />
        <Jump href={examLink(q.exam)}>Abrir caderno da prova</Jump>
        {source && (
          <Jump href={source} external label="Abrir PDF da prova (abre em nova aba)">
            Abrir PDF da prova
          </Jump>
        )}
      </Block>
      {notes && <Notes q={q} href={href} />}
    </Rail>
  );
}
