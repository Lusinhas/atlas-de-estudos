import { clock, type Session } from "~/features/simulations/session";
import { AtlasIcon } from "~/ui/elements";

interface Props {
  session: Session;
  navigate: (index: number) => void;
}

export function Navigation({ session, navigate }: Props) {
  return (
    <nav className="sim-nav" aria-label="Questões do simulado">
      {session.items.map(({ id }, i) => (
        <button
          type="button"
          key={id}
          aria-current={i === session.index ? "step" : undefined}
          aria-label={`Questão ${i + 1}, ${session.choices[id] ? "respondida" : "em branco"}`}
          data-answered={session.choices[id] ? true : undefined}
          onClick={() => navigate(i)}
        >
          {i + 1}
          <AtlasIcon name="check" size={16} />
        </button>
      ))}
    </nav>
  );
}

export function Progress({ session, now }: { session: Session; now: number }) {
  const answered = session.items.filter(({ id }) => session.choices[id]).length;
  const remaining =
    session.deadline === null
      ? null
      : clock(session.deadline - Math.max(now, session.entered));

  return (
    <div className="sim-tracker">
      <div className="window">
        <label>
          <span>
            Questões respondidas{" "}
            <b>
              {answered} de {session.items.length}
            </b>
          </span>
          <progress max={session.items.length} value={answered} />
        </label>
        <div className="sim-time">
          {remaining === null ? (
            <>
              <AtlasIcon name="untimed" size={16} />
              <span>Sem limite de tempo</span>
            </>
          ) : (
            <>
              <AtlasIcon name="clock" size={16} />
              <span>
                Tempo restante <b>{remaining}</b>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
