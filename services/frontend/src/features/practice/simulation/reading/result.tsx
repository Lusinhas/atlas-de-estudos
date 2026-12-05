import { Reason } from "~/features/practice/question";
import { clock, type Session } from "~/features/practice/simulation/session";

const status: Record<string, string> = {
  correct: "Correta",
  incorrect: "Incorreta",
  omitted: "Omitida",
  changed: "Alterada",
};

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
    <section className="pr-card pr-pad">
      <h2>Resultado do simulado</h2>
      <p>
        {score.correct} corretas · {score.incorrect} incorretas · {score.omitted}{" "}
        omitidas · {score.changed} alteradas
      </p>
      <ol>
        {score.items.map((item, i) => (
          <li key={item.id}>
            <h3>
              <a href={`/questoes/${item.id}`}>Questão {i + 1}</a> ·{" "}
              {status[item.status]}
            </h3>
            <p>Tempo por questão {clock(session.elapsed[item.id] ?? 0)}</p>
            {item.choice && <p>Sua resposta {item.choice}</p>}
            {item.answer && <p>Gabarito {item.answer}</p>}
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
