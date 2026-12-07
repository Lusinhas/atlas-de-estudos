import { Block, Facts, Jump, Rail } from "~/features/practice/layout";
import { AtlasIcon } from "~/ui/elements";
import { caption, examLink, webAddress } from "~/ui/practice";
import { Notes } from "./notes";
import type { Question } from "./question";

interface Props {
  q: Question;
  href: string;
  next?: string;
}

export function Resources({ q, href, next }: Props) {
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
      <Notes q={q} href={href} />
      <Steps next={next} />
    </Rail>
  );
}

function Steps({ next }: { next?: string }) {
  return (
    <Block title="Próximo passo">
      <nav className="pr-block-body" aria-label="Navegação entre questões">
        {next && (
          <a className="button primary" href={next}>
            Próxima questão
            <AtlasIcon name="arrow" size={16} />
          </a>
        )}
        <a className="button pr-back" href="/questoes">
          <AtlasIcon name="arrow" size={16} />
          Voltar ao banco
        </a>
      </nav>
    </Block>
  );
}
