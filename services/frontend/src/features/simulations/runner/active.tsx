import { useState } from "react";
import { Confirm, ExamBar } from "~/features/simulations/delivery";
import { AnswerCard, Paper } from "~/features/simulations/reading";
import { move, type Session } from "~/features/simulations/session";

interface Props {
  session: Session;
  now: number;
  update: (s: Session) => void;
  finish: () => void;
  grading: boolean;
}

export function Active({ session: s, now, update, finish, grading }: Props) {
  const [asking, ask] = useState(false);
  const item = s.items[s.index];
  const navigate = (index: number) => update(move(s, index, Date.now()));
  const choose = (value: string) =>
    update({ ...s, choices: { ...s.choices, [item.id]: value } });
  const answered = s.items.filter(({ id }) => s.choices[id]).length;
  const deliver = () => (s.locked ? finish() : ask(true));

  return (
    <section className="sim-active">
      <ExamBar session={s} now={now} grading={grading} deliver={deliver} />
      {s.items.length < s.requested && <Shortfall available={s.items.length} />}
      <div className="pr-detail">
        <fieldset disabled={s.locked} className="sim-session">
          <Paper
            item={item}
            index={s.index}
            total={s.items.length}
            selection={s.choices[item.id] ?? ""}
            choose={choose}
            navigate={navigate}
          />
        </fieldset>
        <aside className="pr-rail sim-rail" aria-label="Andamento do simulado">
          <fieldset disabled={s.locked} className="sim-session">
            <AnswerCard session={s} navigate={navigate} />
          </fieldset>
        </aside>
      </div>
      <Confirm
        open={asking}
        answered={answered}
        total={s.items.length}
        cancel={() => ask(false)}
        confirm={() => {
          ask(false);
          finish();
        }}
      />
    </section>
  );
}

function Shortfall({ available }: { available: number }) {
  const count =
    available === 1 ? "1 questão disponível" : `${available} questões disponíveis`;

  return (
    <p className="notice warning">
      <b>Caderno incompleto</b> · {count} para esses filtros.
    </p>
  );
}
