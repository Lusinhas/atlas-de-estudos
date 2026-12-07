import { Reason } from "~/features/questions";
import { clock, type Session } from "~/features/simulations/session";
import { AtlasIcon } from "~/ui/elements";
import { SectionTitle } from "~/ui/practice";

const outcomes = {
  correct: { one: "Correta", many: "Corretas", icon: "check" },
  incorrect: { one: "Incorreta", many: "Incorretas", icon: "close" },
  omitted: { one: "Omitida", many: "Omitidas", icon: "minus" },
  changed: { one: "Alterada", many: "Alteradas", icon: "refresh" },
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

  const total = score.items.length;

  return (
    <section className="sim-result">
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
            <dd>{score[key as keyof typeof outcomes]}</dd>
          </div>
        ))}
      </dl>
      <SectionTitle>Correção por questão</SectionTitle>
      <ol className="list sim-correction">
        {score.items.map((item, i) => (
          <li key={item.id} data-outcome={item.status}>
            <header>
              <h3>
                <a href={`/questoes/${item.id}`}>Questão {i + 1}</a>
              </h3>
              <strong className="tag">
                {outcomes[item.status as keyof typeof outcomes]?.one ?? item.status}
              </strong>
            </header>
            <dl>
              <div data-key="choice">
                <dt>Sua resposta</dt>
                <dd>{item.choice || "Em branco"}</dd>
              </div>
              {item.answer && (
                <div data-key="answer">
                  <dt>Gabarito</dt>
                  <dd>{item.answer}</dd>
                </div>
              )}
              <div>
                <dt>
                  <AtlasIcon name="clock" size={16} />
                  Tempo por questão
                </dt>
                <dd>{clock(session.elapsed[item.id] ?? 0)}</dd>
              </div>
            </dl>
            {item.status === "incorrect" && <Reason id={item.id} />}
          </li>
        ))}
      </ol>
      <button type="button" className="button primary" onClick={restart}>
        <AtlasIcon name="refresh" size={16} />
        Iniciar outro simulado
      </button>
    </section>
  );
}
