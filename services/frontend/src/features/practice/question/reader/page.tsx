import { Fragment } from "react";
import type { Question } from "~/features/practice/data";
import { Answer, propositions } from "~/features/practice/question/answer";
import { Badge, caption, Frame, Meta, ToolTitle } from "~/features/practice/ui";
import { Reading } from "~/features/practice/ui/layout/blocks";
import { Icon } from "~/ui/elements";
import { Resources } from "./resources";
import { Guidance } from "./solution";

export function QuestionPage({ q, url }: { q: Question; url: URL }) {
  const numeric = propositions(q).length > 0;
  const board = q.exam.institution.shortName;
  const statement = numeric
    ? q.statement?.filter((b) => b.type !== "subitems")
    : q.statement;

  return (
    <Frame label="Banco de questões" back="/questoes">
      <header className="pr-question-head">
        <h1>
          Questão <strong>{q.code ?? q.number}</strong>
        </h1>
        <div>
          <p>
            {board} <span>·</span> {q.exam.year}
          </p>
          <small>{q.exam.phase}</small>
          <Meta
            items={[
              <Fragment key="subject">
                <Icon name="lesson" size={14} /> {q.subject?.name}
              </Fragment>,
              <Fragment key="kind">
                <Icon name="question" size={14} />{" "}
                {numeric ? "Somatória" : caption(q.kind)}
              </Fragment>,
              <Badge key="difficulty" value={q.difficulty} />,
            ]}
          />
        </div>
      </header>
      <div className="pr-question-grid">
        <div>
          <article className="pr-card pr-solving">
            <ToolTitle icon="edit">Resolva a questão</ToolTitle>
            {!!q.context?.length && (
              <details open className="pr-context">
                <summary>Material de apoio</summary>
                <Reading blocks={q.context} />
              </details>
            )}
            <Reading blocks={statement} />
            <Answer question={q} />
          </article>
          <Guidance q={q} />
          <nav className="pr-between" aria-label="Navegação entre questões">
            <a className="pr-button" href="/questoes">
              Voltar ao banco
            </a>
            {q.nextQuestionId && (
              <a
                className="pr-button"
                href={
                  "/questoes/" +
                  q.nextQuestionId +
                  (url.searchParams.has("caderno")
                    ? "?caderno=" +
                      encodeURIComponent(url.searchParams.get("caderno") ?? "")
                    : "")
                }
              >
                Próxima questão
              </a>
            )}
          </nav>
        </div>
        <Resources q={q} />
      </div>
    </Frame>
  );
}
