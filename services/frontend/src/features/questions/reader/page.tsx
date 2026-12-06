import { Fragment } from "react";
import { Answer, propositions } from "~/features/questions/answer";
import { Context } from "~/features/questions/document";
import { Guidance } from "~/features/questions/solution";
import { AtlasIcon } from "~/ui/elements";
import { Badge, caption, Frame, Meta } from "~/ui/practice";
import { Reading } from "~/ui/practice/layout/blocks";
import type { Question } from "./question";
import { Resources } from "./resources";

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
          <span>Questão</span> <strong>{q.code ?? q.number}</strong>
        </h1>
        <div>
          <p>
            {board} <span>·</span> {q.exam.year}
          </p>
          <small>{q.exam.phase}</small>
          <Meta
            items={[
              <Fragment key="subject">
                <AtlasIcon name="lesson" size={15} /> {q.subject?.name}
              </Fragment>,
              <Fragment key="kind">
                <AtlasIcon name="question" size={15} />{" "}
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
            <header className="pr-problem-heading">
              <AtlasIcon name="edit" size={35} />
              <h2>Resolva a questão</h2>
            </header>
            {q.context && <Context blocks={q.context} />}
            <Reading blocks={statement} />
            <Answer question={q} />
          </article>
          <Guidance q={q} />
          <nav className="pr-between" aria-label="Navegação entre questões">
            <a className="pr-button" href="/questoes">
              <AtlasIcon name="arrow" size={16} />
              Voltar ao banco
            </a>
            {q.nextQuestionId && (
              <a
                className="pr-button primary"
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
                <AtlasIcon name="arrow" size={16} />
              </a>
            )}
          </nav>
        </div>
        <Resources q={q} />
      </div>
    </Frame>
  );
}
