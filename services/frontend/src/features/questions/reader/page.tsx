import { propositions } from "~/features/questions/answer";
import { Notes } from "~/features/questions/notes";
import { Paper, questionRoute, Steps } from "~/features/questions/sheet";
import { Guidance } from "~/features/questions/solution";
import { caption, Frame, Head, useNarrow } from "~/ui/practice";
import type { Question } from "./question";
import { Resources } from "./resources";

const levels: Record<string, string> = {
  facil: "Fácil",
  medio: "Média",
  dificil: "Difícil",
};

export function QuestionPage({ q, url }: { q: Question; url: URL }) {
  const route = questionRoute(q, url);
  const narrow = useNarrow();
  const href = notebookAddress(url);

  return (
    <Frame trail={route.trail}>
      <Head title={`Questão ${q.code ?? q.number}`} meta={facts(q)} />
      <div className="pr-detail pr-question">
        <div className="pr-main">
          <Paper q={q} path={href} />
          <Guidance q={q} />
          {narrow && <Notes q={q} href={href} compact />}
          <Steps route={route} />
        </div>
        <Resources q={q} href={href} notes={!narrow} />
      </div>
    </Frame>
  );
}

function facts(q: Question) {
  const kind = propositions(q).length > 0 ? "Somatória" : caption(q.kind);
  const level = levels[q.difficulty];

  return [
    q.subject?.name && `Disciplina: ${q.subject.name}`,
    kind && `Tipo: ${kind}`,
    level && `Dificuldade: ${level}`,
  ];
}

function notebookAddress(url: URL) {
  const booklet = url.searchParams.get("caderno") ?? url.searchParams.get("examId");
  const query = booklet ? `?${new URLSearchParams({ caderno: booklet })}` : "";

  return url.pathname + query;
}
