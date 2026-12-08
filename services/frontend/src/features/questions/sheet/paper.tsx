import { Answer, propositions } from "~/features/questions/answer";
import { Context } from "~/features/questions/document";
import type { Question } from "~/features/questions/reader";
import { bookletName, examTitle, Reading, SheetHead } from "~/ui/practice";

interface PaperProps {
  q: Question;
  path: string;
  place?: string;
}

export function Paper({ q, path, place }: PaperProps) {
  const numeric = propositions(q).length > 0;
  const statement = numeric
    ? q.statement?.filter((block) => block.type !== "subitems")
    : q.statement;
  const { exam } = q;

  return (
    <article className="pr-sheet" aria-labelledby="questao-tarefa">
      <h2 id="questao-tarefa" className="visually-hidden">
        Resolva a questão
      </h2>
      <SheetHead
        number={q.code ?? q.number}
        identity={examTitle(exam)}
        facts={[exam.phase, bookletName(exam), place && `${place} na sequência`]}
      />
      {q.context && (
        <div className="pr-sheet-context">
          <Context blocks={q.context} />
        </div>
      )}
      <div className="pr-sheet-body">
        <Reading blocks={statement} />
      </div>
      <Answer question={q} path={path} />
    </article>
  );
}
