import { Label } from "~/features/simulations/reading";
import { clock, type Session } from "~/features/simulations/session";
import { Icon } from "~/ui/elements";

interface BarProps {
  session: Session;
  now: number;
  grading: boolean;
  deliver: () => void;
}

const warning = 5 * 60000;

export function ExamBar({ session, now, grading, deliver }: BarProps) {
  const total = session.items.length;
  const answered = session.items.filter(({ id }) => session.choices[id]).length;

  return (
    <header className="sim-bar">
      <div className="sim-bar-title">
        <h1>Simulado</h1>
        <p>
          Questão {session.index + 1} de {total}
        </p>
      </div>
      <label className="sim-progress">
        <span>
          Questões respondidas{" "}
          <b>
            {answered} de {total}
          </b>
        </span>
        <progress max={total} value={answered} />
      </label>
      <Clock session={session} now={now} />
      <button type="button" className="button sim-card-open" popoverTarget="sim-cartao">
        <Icon name="list" size={16} />
        Questões
        <span className="count">
          {answered}/{total}
        </span>
      </button>
      <Deliver session={session} grading={grading} deliver={deliver} />
    </header>
  );
}

function Clock({ session, now }: { session: Session; now: number }) {
  if (session.deadline === null) {
    return (
      <p className="sim-clock">
        <Icon name="untimed" size={16} />
        <span>Sem limite de tempo</span>
      </p>
    );
  }

  const left = session.deadline - Math.max(now, session.entered);

  return (
    <p className="sim-clock" data-late={left <= warning || undefined}>
      <Icon name="clock" size={16} />
      <span>
        Tempo restante <b>{clock(left)}</b>
      </span>
    </p>
  );
}

function Deliver({ session, grading, deliver }: Omit<BarProps, "now">) {
  const [full, short] = grading
    ? ["Corrigindo…", "Corrigindo…"]
    : session.locked
      ? ["Tentar corrigir novamente", "Corrigir de novo"]
      : ["Entregar simulado", "Entregar"];

  return (
    <button
      type="button"
      className="button primary sim-deliver"
      aria-label={full}
      aria-busy={grading || undefined}
      disabled={grading}
      onClick={deliver}
    >
      <Icon name="done" size={16} />
      <span key={full} className="arrive">
        <Label full={full} short={short} />
      </span>
    </button>
  );
}
