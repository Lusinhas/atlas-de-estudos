import { PencilLine } from "lucide-react";
import { Fragment } from "react";
import { Answer, propositions } from "~/features/practice/question/answer";
import { Guidance } from "~/features/practice/question/solution";
import { Badge, caption, Frame, Meta } from "~/features/practice/ui";
import { Reading } from "~/features/practice/ui/layout/blocks";
import { Icon } from "~/ui/elements";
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
            <header className="pr-problem-heading">
              <PencilLine size={35} strokeWidth={1.8} aria-hidden="true" />
              <h2>Resolva a questão</h2>
            </header>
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
              <Icon name="back" size={17} />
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
                <Icon name="arrow" size={17} />
              </a>
            )}
          </nav>
        </div>
        <Resources q={q} />
      </div>
    </Frame>
  );
}
