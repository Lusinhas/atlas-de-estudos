import { Answer, propositions } from "~/features/questions/answer";
import { Context } from "~/features/questions/document";
import { Guidance } from "~/features/questions/solution";
import { AtlasIcon, PageHeader } from "~/ui/elements";
import { Badge, caption, Frame } from "~/ui/practice";
import { Reading } from "~/ui/practice/layout/blocks";
import type { Question } from "./question";
import { Resources } from "./resources";

export function QuestionPage({ q, url }: { q: Question; url: URL }) {
  const numeric = propositions(q).length > 0;
  const booklet = url.searchParams.get("caderno") ?? url.searchParams.get("examId");
  const context = booklet ? `?${new URLSearchParams({ caderno: booklet })}` : "";
  const statement = numeric
    ? q.statement?.filter((b) => b.type !== "subitems")
    : q.statement;
  const origin = [`${q.exam.institution.shortName} ${q.exam.year}`, q.exam.phase];

  return (
    <Frame label="Banco de questões" back="/questoes">
      <PageHeader
        title={`Questão ${q.code ?? q.number}`}
        eyebrow={origin.filter(Boolean).join(" · ")}
        description={q.topic?.name}
      >
        <div className="chips pr-facts">
          {q.subject?.name && (
            <span className="tag">
              <AtlasIcon name="lesson" size={13} /> {q.subject.name}
            </span>
          )}
          <span className="tag">
            <AtlasIcon name="question" size={13} />{" "}
            {numeric ? "Somatória" : caption(q.kind)}
          </span>
          {q.difficulty && <Badge value={q.difficulty} />}
        </div>
      </PageHeader>
      <div className="split pr-question">
        <div className="pr-main">
          <article className="window pr-paper">
            <h2 className="window-title">
              <AtlasIcon name="edit" size={14} />
              Resolva a questão
            </h2>
            <div className="window-body">
              {q.context && <Context blocks={q.context} />}
              <Reading blocks={statement} />
              <Answer question={q} />
            </div>
          </article>
          <Guidance q={q} />
          <Between
            next={q.nextQuestionId && `/questoes/${q.nextQuestionId}${context}`}
          />
        </div>
        <Resources q={q} href={url.pathname + context} />
      </div>
    </Frame>
  );
}

function Between({ next }: { next?: string }) {
  return (
    <nav className="pr-between" aria-label="Navegação entre questões">
      <a className="button" href="/questoes">
        <AtlasIcon name="arrow" size={16} />
        Voltar ao banco
      </a>
      {next && (
        <a className="button primary" href={next}>
          Próxima questão
          <AtlasIcon name="arrow" size={16} />
        </a>
      )}
    </nav>
  );
}
