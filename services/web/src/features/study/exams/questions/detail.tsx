import { Link, useParams } from "react-router";
import {
  firstText,
  identifier,
  object,
  route,
  segment,
  unwrapped,
  useResource,
} from "../../data";
import { QuestionLayout } from "../../layout";
import { Material } from "../../material";
import { Answer } from "../../practice";
import { Status } from "../../ui";
import { Hints } from "./hints";

export function Question() {
  const { question = "" } = useParams();
  const source = useResource(`/questions/${segment(question)}`);
  const data = source.data ?? {};
  const current = unwrapped(data, "question");
  const title = firstText(
    current.title,
    current.number ? `Questão ${current.number}` : "Questão",
  );
  const assets = data.assets ?? current.assets;
  const exam = route("exam", object(current.exam));
  const next = route("question", { id: current.nextQuestionId });

  return (
    <QuestionLayout row={current} title={title}>
      <Status source={source} />
      {source.data ? (
        <>
          <article className="study-reader">
            <h2>Resolva a questão</h2>
            <Material value={current.context ?? current.support} assets={assets} />
            <Material
              value={current.statement ?? current.content ?? data.statement}
              assets={assets}
            />
            <Answer
              key={identifier(current.id) || question}
              question={current}
              assets={assets}
              title={title}
            />
          </article>
          <Hints
            key={identifier(current.id) || question}
            hints={current.hints ?? data.hints}
            solution={current.solution ?? data.solution}
            assets={assets}
          />
          {exam || next ? (
            <nav className="study-adjacent" aria-label="Questões desta prova">
              {exam ? <Link to={exam}>Ver prova completa</Link> : null}
              {next ? <Link to={next}>Próxima questão</Link> : null}
            </nav>
          ) : null}
        </>
      ) : null}
    </QuestionLayout>
  );
}
