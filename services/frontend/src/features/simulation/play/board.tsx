import { Button, Section } from "../../../ui/styles";
import type { Paper } from "../data";
import { Prompt } from "./question";
import { clock } from "./timer";

export function Board({
  paper,
  remaining,
  submitting,
  problem,
  go,
  choose,
  finish,
}: {
  paper: Paper;
  remaining: number;
  submitting: boolean;
  problem: string;
  go: (index: number) => void;
  choose: (letter: string) => void;
  finish: () => void;
}) {
  const item = paper.items[paper.index];
  const { choices } = paper;
  const answered = Object.values(choices).filter(Boolean).length;
  const ended = remaining === 0 || paper.sealed !== undefined;

  return (
    <Section
      title="Caderno do simulado"
      action={
        <output className="atlas-sim-clock" role="timer" aria-label="Tempo restante">
          {clock(remaining)}
        </output>
      }
    >
      {paper.items.length < paper.requested && (
        <p className="notice" role="status">
          Caderno incompleto: {paper.items.length} de {paper.requested} questões
          disponíveis.
        </p>
      )}
      <p className="atlas-sim-progress">
        {answered} de {paper.items.length} respondidas
      </p>
      <nav className="atlas-sim-navigation" aria-label="Questões do simulado">
        {paper.items.map(({ id }, index) => (
          <button
            type="button"
            key={id}
            disabled={ended}
            aria-label={`Questão ${index + 1}${choices[id] ? ", respondida" : ""}`}
            aria-current={index === paper.index ? "step" : undefined}
            data-answered={Boolean(choices[id])}
            onClick={() => go(index)}
          >
            {index + 1}
          </button>
        ))}
      </nav>
      <article className="panel atlas-sim-question">
        <h3>
          Questão {paper.index + 1} de {paper.items.length}
        </h3>
        <p>{[item.board, item.year, item.subject].filter(Boolean).join(" · ")}</p>
        <Prompt paper={paper} select={choose} disabled={ended} />
      </article>
      <div className="actions atlas-sim-actions">
        <Button
          variant="secondary"
          disabled={ended || paper.index === 0}
          onClick={() => go(paper.index - 1)}
        >
          Questão anterior
        </Button>
        <Button
          variant="secondary"
          disabled={ended || paper.index + 1 === paper.items.length}
          onClick={() => go(paper.index + 1)}
        >
          Próxima questão
        </Button>
        <Button disabled={submitting} onClick={finish}>
          {submitting
            ? "Corrigindo…"
            : problem
              ? "Tentar corrigir novamente"
              : "Corrigir simulado"}
        </Button>
      </div>
      {remaining === 0 && <p role="status">O tempo do simulado terminou.</p>}
      {problem && (
        <p className="notice" role="alert">
          {problem}
        </p>
      )}
    </Section>
  );
}
