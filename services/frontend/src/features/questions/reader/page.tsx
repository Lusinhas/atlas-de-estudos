import { Line } from "~/features/practice/layout";
import { Answer, propositions } from "~/features/questions/answer";
import { Context } from "~/features/questions/document";
import { Guidance } from "~/features/questions/solution";
import { PageHeader } from "~/ui/elements";
import { Badge, caption, Frame, Reading } from "~/ui/practice";
import type { Question } from "./question";
import { Resources } from "./resources";

export function QuestionPage({ q, url }: { q: Question; url: URL }) {
  const numeric = propositions(q).length > 0;
  const booklet = url.searchParams.get("caderno") ?? url.searchParams.get("examId");
  const context = booklet ? `?${new URLSearchParams({ caderno: booklet })}` : "";

  return (
    <Frame label="Banco de questões" back="/questoes">
      <Heading q={q} kind={numeric ? "Somatória" : caption(q.kind)} />
      <div className="pr-detail">
        <div className="pr-main">
          <Paper q={q} numeric={numeric} />
          <Guidance q={q} />
        </div>
        <Resources
          q={q}
          href={url.pathname + context}
          next={q.nextQuestionId && `/questoes/${q.nextQuestionId}${context}`}
        />
      </div>
    </Frame>
  );
}

function Heading({ q, kind }: { q: Question; kind: string }) {
  const origin = [`${q.exam.institution.shortName} ${q.exam.year}`, q.exam.phase];

  return (
    <PageHeader
      title={`Questão ${q.code ?? q.number}`}
      eyebrow={origin.filter(Boolean).join(" · ")}
      description={q.topic?.name}
    >
      <Line
        items={[
          q.subject?.name,
          kind,
          q.difficulty && <Badge key="difficulty" value={q.difficulty} />,
        ]}
      />
    </PageHeader>
  );
}

function Paper({ q, numeric }: { q: Question; numeric: boolean }) {
  const statement = numeric
    ? q.statement?.filter((b) => b.type !== "subitems")
    : q.statement;

  return (
    <article className="pr-paper" aria-labelledby="questao-tarefa">
      <h2 id="questao-tarefa" className="visually-hidden">
        Resolva a questão
      </h2>
      {q.context && <Context blocks={q.context} />}
      <Reading blocks={statement} />
      <Answer question={q} />
    </article>
  );
}
