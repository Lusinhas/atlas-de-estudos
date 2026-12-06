import { AlarmClockOff, Check, Clock3 } from "lucide-react";
import { clock, type Session } from "~/features/simulations/session";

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
          onClick={() => navigate(i)}
        >
          {i + 1}
          {session.choices[id] && (
            <Check size={12} strokeWidth={3} aria-hidden="true" />
          )}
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
    <div className="pr-card sim-tracker">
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
            <AlarmClockOff aria-hidden="true" size={20} />
            <span>Sem limite de tempo</span>
          </>
        ) : (
          <>
            <Clock3 aria-hidden="true" size={20} />
            <span>
              Tempo restante <b>{remaining}</b>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
