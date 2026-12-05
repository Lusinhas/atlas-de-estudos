import { Check, Clock3, Minus, RefreshCw, X } from "lucide-react";
import { Reason } from "~/features/questions";
import { clock, type Session } from "~/features/simulations/session";
import { SectionTitle } from "~/ui/practice";

const outcomes = {
  correct: { one: "Correta", many: "Corretas", Icon: Check },
  incorrect: { one: "Incorreta", many: "Incorretas", Icon: X },
  omitted: { one: "Omitida", many: "Omitidas", Icon: Minus },
  changed: { one: "Alterada", many: "Alteradas", Icon: RefreshCw },
} as const;

export function Result({
  session,
  restart,
}: {
  session: Session;
  restart: () => void;
}) {
  const score = session.score;

  if (!score) {
    return null;
  }

  return (
    <section className="sim-result">
      <SectionTitle>Resultado do simulado</SectionTitle>
      <dl className="sim-metrics" aria-label="Desempenho no simulado">
        {Object.entries(outcomes).map(([key, { many, Icon }]) => (
          <div key={key} className="pr-card" data-outcome={key}>
            <dt>
              <Icon aria-hidden="true" size={17} />
              {many}
            </dt>
            <dd>{score[key as keyof typeof outcomes]}</dd>
          </div>
        ))}
      </dl>
      <SectionTitle>Correção por questão</SectionTitle>
      <ol className="sim-correction">
        {score.items.map((item, i) => (
          <li className="pr-card" key={item.id}>
            <header>
              <h3>
                <a href={`/questoes/${item.id}`}>Questão {i + 1}</a>
              </h3>
              <strong data-outcome={item.status}>
                {outcomes[item.status as keyof typeof outcomes]?.one ?? item.status}
              </strong>
            </header>
            <dl>
              <div>
                <dt>Sua resposta</dt>
                <dd>{item.choice || "Em branco"}</dd>
              </div>
              {item.answer && (
                <div>
                  <dt>Gabarito</dt>
                  <dd>{item.answer}</dd>
                </div>
              )}
              <div>
                <dt>
                  <Clock3 size={14} aria-hidden="true" />
                  Tempo por questão
                </dt>
                <dd>{clock(session.elapsed[item.id] ?? 0)}</dd>
              </div>
            </dl>
            {item.status === "incorrect" && <Reason id={item.id} />}
          </li>
        ))}
      </ol>
      <button type="button" className="pr-button primary" onClick={restart}>
        Iniciar outro simulado
      </button>
    </section>
  );
}
