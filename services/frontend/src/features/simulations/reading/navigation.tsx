import { clock, type Session } from "~/features/simulations/session";
import { AtlasIcon } from "~/ui/elements";

interface Props {
  session: Session;
  navigate: (index: number) => void;
}

interface KeyProps {
  index: number;
  current: boolean;
  answered: boolean;
  select: () => void;
}

export function Navigation({ session, navigate }: Props) {
  return (
    <nav className="sim-nav" aria-label="Questões do simulado">
      {session.items.map(({ id }, i) => (
        <Key
          key={id}
          index={i}
          current={i === session.index}
          answered={!!session.choices[id]}
          select={() => navigate(i)}
        />
      ))}
    </nav>
  );
}

function Key({ index, current, answered, select }: KeyProps) {
  const state = answered ? "respondida" : "em branco";

  return (
    <button
      type="button"
      aria-current={current ? "step" : undefined}
      aria-label={`Questão ${index + 1}, ${state}`}
      data-answered={answered || undefined}
      onClick={select}
    >
      {index + 1}
      <AtlasIcon name="check" size={16} />
    </button>
  );
}

export function Progress({ session, now }: { session: Session; now: number }) {
  const answered = session.items.filter(({ id }) => session.choices[id]).length;
  const remaining =
    session.deadline === null
      ? null
      : clock(session.deadline - Math.max(now, session.entered));

  return (
    <header className="sim-tracker">
      <h2>Caderno do simulado</h2>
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
        <AtlasIcon name={remaining === null ? "untimed" : "clock"} size={16} />
        {remaining === null ? (
          <span>Sem limite de tempo</span>
        ) : (
          <span>
            Tempo restante <b>{remaining}</b>
          </span>
        )}
      </div>
    </header>
  );
}
