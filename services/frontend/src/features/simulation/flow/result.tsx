import { Button, Section } from "../../../ui/styles";
import { ErrorCause } from "../../personal";
import type { Mark, Paper, Score } from "../data";
import { clock, elapsedTime } from "../play";

const labels: Record<Mark["status"], string> = {
  correct: "Correta",
  incorrect: "Incorreta",
  omitted: "Omitida",
  changed: "Alterada",
};

export function Result({
  owner,
  score,
  paper,
  reset,
}: {
  owner: string;
  score: Score;
  paper: Paper;
  reset: () => void;
}) {
  return (
    <Section
      title="Resultado do simulado"
      action={
        <Button variant="secondary" onClick={reset}>
          Novo simulado
        </Button>
      }
    >
      {paper.items.length < paper.requested && (
        <p className="notice">
          Caderno incompleto: {paper.items.length} de {paper.requested} questões
          disponíveis.
        </p>
      )}
      <dl className="atlas-sim-summary">
        <div>
          <dt>Acertos</dt>
          <dd>{score.correct}</dd>
        </div>
        <div>
          <dt>Erros</dt>
          <dd>{score.incorrect}</dd>
        </div>
        <div>
          <dt>Omissões</dt>
          <dd>{score.omitted}</dd>
        </div>
        <div>
          <dt>Questões alteradas</dt>
          <dd>{score.changed}</dd>
        </div>
      </dl>
      <ol className="atlas-sim-results">
        {score.items.map((mark, index) => {
          const item = paper.items.find(({ id }) => id === mark.id);

          if (!item) {
            return null;
          }

          const href = `/questoes/${encodeURIComponent(item.id)}`;
          const title = `Questão ${item.number} · ${item.board} ${item.year}`;

          return (
            <li className="panel" key={item.id}>
              <h3>
                Questão {index + 1} — {labels[mark.status]}
              </h3>
              <p>
                {title} · Tempo na questão: {clock(elapsedTime(paper, item.id))}
              </p>
              <p>Sua resposta: {mark.choice ?? "Nenhuma"}</p>
              {mark.answer && <p>Resposta correta: {mark.answer}</p>}
              {mark.status === "changed" && (
                <p>A questão mudou ou está indisponível. Ela não conta como erro.</p>
              )}
              {mark.status === "incorrect" && (
                <ErrorCause
                  id={item.id}
                  title={title}
                  href={href}
                  subject={item.subject ?? undefined}
                  subjectId={item.subjectSlug ?? undefined}
                  expectedOwner={owner}
                />
              )}
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
