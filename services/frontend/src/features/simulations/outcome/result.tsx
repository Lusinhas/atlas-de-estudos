import { Move, NextStep } from "~/features/practice/layout";
import { clock, type Score, type Session } from "~/features/simulations/session";
import { Icon } from "~/ui/elements";
import { Head, KeepNote } from "~/ui/practice";
import { Corrections } from "./correction";
import { type Outcome, outcomes } from "./labels";

interface Props {
  session: Session;
  restart: () => void;
}

export function Result({ session, restart }: Props) {
  const score = session.score;

  if (!score) {
    return null;
  }

  const total = score.items.length;
  const spent = Object.values(session.elapsed).reduce((sum, time) => sum + time, 0);

  return (
    <section className="sim-result">
      <Head
        title="Resultado do simulado"
        meta={[
          `${score.correct} de ${total} ${total === 1 ? "correta" : "corretas"}`,
          `Tempo total: ${clock(spent)}`,
        ]}
      />
      <KeepNote path="/simulados" />
      <Metrics score={score} />
      <Corrections items={score.items} elapsed={session.elapsed} />
      <NextStep detail="Revise os erros enquanto a prova está fresca.">
        <span className="pr-member">
          <Move href="/caderno/erros" icon="notebook">
            Abrir caderno de erros
          </Move>
        </span>
        <button type="button" className="button primary" onClick={restart}>
          <Icon name="refresh" size={16} />
          Iniciar outro simulado
        </button>
      </NextStep>
    </section>
  );
}

function Metrics({ score }: { score: Score }) {
  const total = score.items.length;
  const rate = total ? Math.round((score.correct / total) * 100) : 0;

  return (
    <div className="pr-panel sim-score">
      <p className="sim-rate graph-paper">
        <b>{rate}%</b>
        <span>de acerto</span>
      </p>
      <dl className="sim-metrics" aria-label="Desempenho no simulado">
        {Object.entries(outcomes).map(([key, { many, icon }]) => (
          <div key={key} data-outcome={key}>
            <dt>
              <Icon name={icon} size={16} />
              {many}
            </dt>
            <dd>{score[key as Outcome]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
