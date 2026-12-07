import type { Score, Session } from "~/features/simulations/session";
import { AtlasIcon } from "~/ui/elements";
import { SectionTitle } from "~/ui/practice";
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

  return (
    <section className="sim-result">
      <Metrics score={score} />
      <Corrections items={score.items} elapsed={session.elapsed} restart={restart} />
    </section>
  );
}

function Metrics({ score }: { score: Score }) {
  const total = score.items.length;

  return (
    <div className="pr-panel">
      <SectionTitle detail={`${score.correct} de ${total} corretas`}>
        Resultado do simulado
      </SectionTitle>
      <dl className="sim-metrics" aria-label="Desempenho no simulado">
        {Object.entries(outcomes).map(([key, { many, icon }]) => (
          <div key={key} data-outcome={key}>
            <dt>
              <AtlasIcon name={icon} size={16} />
              {many}
            </dt>
            <dd>{score[key as Outcome]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
